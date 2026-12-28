// Tooltip test: hover, glide to the next button, keyboard, Escape, press, touch hold, screen edges.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const shot = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-open-${name}.png`
  // The visible tooltip: the text of the open popup.
  const seen = (page) => page.evaluate(() => [...document.querySelectorAll("[data-side][data-open]")].map((el) => (el.querySelector("[data-current]") ?? el).innerText.replace(/\s+/g, " ").trim()).filter(Boolean).at(-1) ?? "")
  const box = (page) => page.evaluate(() => {
    const el = [...document.querySelectorAll("[data-side][data-open]")].filter((e) => e.offsetWidth > 20).at(-1)
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height, theme: el.closest("[data-theme]")?.dataset.theme }
  })
  const run = async (name, options, body) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
    const page = await context.newPage()
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const button = (label, theme = "light") => page.locator(`[data-theme=${theme}]`).getByRole("button", { name: label, exact: true }).first()
      await button("Bold").waitFor()
      await page.waitForTimeout(300)
      await body(page, button)
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await context.close()
  }

  await Promise.all([
    ...[["light", 1440], ["dark", 1440], ["light", 390]].map(([theme, width]) =>
      run(`hover ${theme} ${width}`, { viewport: { width, height: 900 } }, async (page, button) => {
        const target = button("Insert link", theme)
        const before = await target.boundingBox()
        await target.hover()
        await page.waitForTimeout(150)
        expect((await seen(page)) === "", "shown as soon as the pointer brushed it")
        await page.waitForTimeout(900)
        expect((await seen(page)).startsWith("Insert link"), "hovering did not show the name")
        const r = await box(page)
        const after = await target.boundingBox()
        expect(r.theme === theme, "tooltip opened outside the theme area")
        expect(r.x >= 0 && r.x + r.width <= width, "tooltip overflows the screen")
        expect(r.y + r.height <= after.y + 1, "tooltip covers the button")
        expect(before.x === after.x && before.width === after.width, "button moved when the tooltip appeared")
        expect(Math.abs(r.x + r.width / 2 - after.x - after.width / 2) < 2, "tooltip is not centred on the button")
        await page.screenshot({ path: shot(`${theme}-${width}`), clip: { x: Math.max(0, after.x - 170), y: after.y - 90, width: 340, height: 150 } })
      }),
    ),
    run("glide", {}, async (page, button) => {
      await button("Bold").hover()
      await page.waitForTimeout(800)
      await button("Italic").hover()
      await page.waitForTimeout(100)
      const mid = await box(page)
      await page.waitForTimeout(500)
      const end = await box(page)
      expect((await seen(page)).startsWith("Italic"), "moving to the next button did not change the text")
      expect(mid && mid.x < end.x, "tooltip jumped to the next button instead of sliding")
      const b = await button("Italic").boundingBox()
      expect(Math.abs(end.x + end.width / 2 - b.x - b.width / 2) < 2, "off the button after sliding")
      await page.mouse.move(5, 5)
      await page.waitForTimeout(500)
      expect((await seen(page)) === "", "tooltip stays after the pointer left")
    }),
    run("reopen", {}, async (page, button) => {
      await button("Bold").hover()
      await page.waitForTimeout(800)
      await page.mouse.move(5, 5)
      await page.waitForTimeout(250)
      await button("Image").hover()
      const b = await button("Image").boundingBox()
      let far = 0
      for (let i = 0; i < 12; i++) {
        const r = await box(page)
        if (r) far = Math.max(far, Math.abs(r.x + r.width / 2 - b.x - b.width / 2))
        await page.waitForTimeout(25)
      }
      expect(far < 8, `reopening on another button flew in from afar (${Math.round(far)} px off)`)
    }),
    run("keys", {}, async (page, button) => {
      await button("Home").focus()
      await page.keyboard.press("Tab")
      await page.waitForTimeout(700)
      expect((await seen(page)).startsWith("Search"), "Tab to the button did not show it")
      const r = await box(page)
      const b = await button("Search").boundingBox()
      expect(r.x >= b.x + b.width, "vertical bar but the tooltip did not open to the right")
      await page.keyboard.press("Escape")
      await page.waitForTimeout(400)
      expect((await seen(page)) === "", "Escape did not close it")
    }),
    run("press", {}, async (page, button) => {
      await button("Bold").hover()
      await page.waitForTimeout(800)
      await button("Bold").click()
      await page.waitForTimeout(400)
      expect((await seen(page)) === "", "tooltip still in the way after pressing")
      expect((await button("Bold").getAttribute("aria-pressed")) === "true", "tooltip swallowed the press")
    }),
    run("long name", {}, async (page, button) => {
      const target = button("Attach a photo, document or recording")
      await target.scrollIntoViewIfNeeded()
      await target.hover()
      await page.waitForTimeout(1000)
      const r = await box(page)
      expect(r.x >= 0 && r.width <= 260, "long name makes the tooltip too wide or overflow the edge")
      await page.screenshot({ path: shot("long-name"), clip: { x: 0, y: Math.max(0, r.y - 30), width: 340, height: 150 } })
    }),
    run("touch", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page, button) => {
      const target = button("Bold")
      await target.scrollIntoViewIfNeeded()
      await target.tap()
      await page.waitForTimeout(300)
      expect((await target.getAttribute("aria-pressed")) === "true", "quick tap did not press")
      const b = await target.boundingBox()
      const cdp = await page.context().newCDPSession(page)
      const touchPoints = [{ x: b.x + 20, y: b.y + 20 }]
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints })
      await page.waitForTimeout(1000)
      expect((await seen(page)).startsWith("Bold"), "holding the button did not show the tooltip")
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
      await page.waitForTimeout(300)
      expect((await target.getAttribute("aria-pressed")) === "true", "holding to read pressed the button")
      await page.waitForTimeout(1600)
      await target.press("Enter")
      expect((await target.getAttribute("aria-pressed")) === "false", "after a hold the next press is still swallowed")
      await page.waitForTimeout(400)
      expect((await seen(page)) === "", "tooltip did not close by itself after release")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async (page, button) => {
      await button("Bold").hover()
      await page.waitForTimeout(450)
      const left = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.("[data-side]")).length)
      expect(left === 0, "reduced motion is on but the tooltip still animates")
    }),
  ])
  return wrong
}
