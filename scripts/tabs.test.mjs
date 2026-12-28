// Tabs: clicking, keyboard, disabled item, sideways scroll, the marker, motion, reduced motion.
export async function test(browser, url) {
  const wrong = []
  for (const variant of ["track", "line", "sheet"]) {
    const expect = (ok, message) => ok || wrong.push(`${variant}: ${message}`)
    const run = async (title, options, body) => {
      const name = `${variant}, ${title}`
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
      page.setDefaultTimeout(4000)
      page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
      try {
        await page.goto(url, { timeout: 30000 })
        const root = page.locator("[data-theme=light]")
        const live = root.locator(`[data-state='Light, live'] [data-variant=${variant}]`)
        await live.getByRole("tab").first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(300)
        await body(page, live, root)
      } catch (e) {
        wrong.push(`${name}: ${e.message.split("\n")[0]}`)
      }
      await page.close()
    }
    const selected = (at) => at.locator("[role=tab][aria-selected=true]")
    // The marker is the only element in the tab row that is not a tab.
    const gap = (at) =>
      at.locator("[role=tablist]").evaluate((list) => {
        const mark = [...list.children].find((e) => e.getAttribute("role") !== "tab").getBoundingClientRect()
        const tab = list.querySelector("[aria-selected=true]").getBoundingClientRect()
        return Math.max(Math.abs(mark.left - tab.left), Math.abs(mark.right - tab.right))
      })

    await Promise.all([
      run("click", {}, async (page, live) => {
        expect((await gap(live)) < 1, "marker is off on first load")
        await live.getByRole("tab", { name: "Members" }).click()
        await page.waitForTimeout(600)
        const panel = live.getByRole("tabpanel")
        expect((await panel.count()) === 1 && (await panel.textContent()).includes("Amy Parker"), "content does not change on click")
        expect((await panel.getAttribute("aria-labelledby")) === (await selected(live).getAttribute("id")), "panel is not labelled by its tab")
        expect((await gap(live)) < 1, "marker does not match the selected item")
      }),
      run("keyboard", {}, async (page, live) => {
        await selected(live).focus()
        await page.keyboard.press("ArrowRight")
        expect((await selected(live).textContent()).startsWith("Files"), "right arrow does not move to the next item")
        await page.keyboard.press("End")
        expect((await selected(live).textContent()) === "Settings", "End does not reach the last item")
        await page.keyboard.press("ArrowRight")
        expect((await selected(live).textContent()).startsWith("Tasks"), "does not wrap around at the end")
      }),
      run("disabled item", {}, async (page, live, root) => {
        const at = root.locator(`[data-state^='With a disabled item'] [data-variant=${variant}]`)
        await at.getByRole("tab", { name: "Members" }).click({ force: true })
        expect((await selected(at).textContent()).startsWith("Files"), "disabled item can still be pressed")
      }),
      ...[1440, 390].map((width) =>
        run(`sideways scroll ${width}`, { viewport: { width, height: 900 }, hasTouch: width === 390 }, async (page, live, root) => {
          const at = root.locator(`[data-state^='Many items'] [data-variant=${variant}]`)
          const inside = () =>
            selected(at).evaluate((tab) => {
              const box = tab.parentElement.parentElement.getBoundingClientRect()
              const t = tab.getBoundingClientRect()
              return t.left >= box.left - 1 && t.right <= box.right + 1
            })
          expect(await inside(), `${width}: selected item is outside the edge`)
          await selected(at).focus()
          const y = await page.evaluate(() => scrollY)
          await page.keyboard.press("End")
          await page.waitForTimeout(900)
          expect(await inside(), `${width}: picking the last item does not scroll to it`)
          expect((await gap(at)) < 1, `${width}: marker is off while scrolled`)
          expect((await page.evaluate(() => scrollY)) === y, `${width}: the whole page scrolls along`)
        }),
      ),
      run("motion", {}, async (page, live) => {
        const seen = live.evaluate(async (el) => {
          const mark = [...el.querySelector("[role=tablist]").children].find((e) => e.getAttribute("role") !== "tab")
          const kinds = new Set()
          el.addEventListener("transitionrun", (e) => kinds.add(e.target === mark ? "marker" : e.target.getAttribute?.("role") === "tabpanel" ? "panel" : ""), true)
          await new Promise((r) => setTimeout(r, 1200))
          return [...kinds]
        })
        await page.waitForTimeout(100)
        await live.getByRole("tab", { name: "Settings" }).click()
        const kinds = await seen
        expect(kinds.includes("marker"), "marker jumps instead of sliding")
        expect(kinds.includes("panel"), "content changes without motion")
      }),
      run("reduced motion", { reducedMotion: "reduce" }, async (page, live) => {
        await live.getByRole("tab", { name: "Settings" }).click()
        await page.waitForTimeout(50)
        expect((await gap(live)) < 1, "marker still moves with reduced motion")
        expect((await live.evaluate((el) => el.getAnimations({ subtree: true }).length)) === 0, "still animates with reduced motion")
      }),
    ])
  }
  return wrong
}
