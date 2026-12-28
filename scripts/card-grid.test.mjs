// Card grid: cards slide, quick repeats, focus is kept, window resizing, column count, reduced motion.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const run = async (name, options, body) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options })
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const root = page.locator("[data-theme=light]")
      const live = root.locator("[data-state]").first()
      const card = (n) => live.getByRole("listitem").filter({ has: page.getByRole("button", { name: n, exact: true }) })
      const button = (n) => live.getByRole("button", { name: n, exact: true })
      const remove = async (n) => {
        await button(`Actions for ${n}`).focus()
        await page.keyboard.press("Enter")
        await page.getByRole("menuitem", { name: "Delete", exact: true }).waitFor()
        await page.waitForTimeout(250)
        await page.keyboard.press("End")
        await page.keyboard.press("Enter")
      }
      const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName)
      const names = () => live.locator("[data-open]").allTextContents()
      // Records where one card is on every frame while something happens.
      const track = async (n, act, ms = 600) => {
        const el = await card(n).elementHandle()
        const path = el.evaluate((e, time) => new Promise((done) => {
          const out = [], from = performance.now()
          const step = () => {
            const r = e.getBoundingClientRect()
            out.push([r.x, r.y])
            performance.now() - from < time ? requestAnimationFrame(step) : done(out)
          }
          step()
        }), ms)
        await act()
        return path
      }
      await button("Add").waitFor()
      await page.waitForTimeout(500)
      await body({ page, root, live, card, button, remove, focused, names, track })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }
  const between = (path) => {
    const [a, b] = [path[0], path.at(-1)]
    return path.filter(([x, y]) => Math.hypot(x - a[0], y - a[1]) > 8 && Math.hypot(x - b[0], y - b[1]) > 8).length
  }

  await Promise.all([
    run("shuffle", {}, async ({ button, names, track }) => {
      const path = await track("Product photos", () => button("Shuffle").click())
      expect((await names()).join() === "Product photos,New pricing page,Model apartment,Spring launch", "wrong order after shuffle")
      expect(between(path) >= 3, "card jumps on shuffle instead of sliding")
    }),
    run("quick double shuffle", {}, async ({ page, button, track }) => {
      const path = await track("Product photos", async () => {
        await button("Shuffle").click()
        await page.waitForTimeout(60)
        await button("Shuffle").click()
      }, 900)
      const steps = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]))
      const span = Math.max(...path.map(([x]) => x)) - Math.min(...path.map(([x]) => x))
      expect(Math.max(...steps) < Math.max(span, 300) * 0.75, `card jerks ${Math.round(Math.max(...steps))}px in one step mid-slide`)
    }),
    run("add", {}, async ({ page, live, button, names }) => {
      await button("Add").click()
      await page.waitForTimeout(700)
      expect((await names())[0] === "New project 1", "new card is not first")
      await live.screenshot({ path: `.shots/card-grid-added.png` })
    }),
    run("removing a card does not grow the grid", {}, async ({ page, live, remove }) => {
      const height = () => live.locator("ul").first().evaluate((e) => e.offsetHeight)
      const before = await height()
      let most = 0, going = true
      const watch = (async () => { while (going) { most = Math.max(most, await height()); await page.waitForTimeout(16) } })()
      await remove("Product photos")
      await page.waitForTimeout(500)
      going = false
      await watch
      expect(most <= before + 1, `grid grows ${most - before}px when a card is removed`)
    }),
    run("focus", {}, async ({ page, live, remove, focused, names }) => {
      await remove("Product photos")
      await page.waitForTimeout(700)
      expect((await focused()) === "New pricing page", `removed a middle card and focus is on ${await focused()}`)
      await remove("Model apartment")
      await page.waitForTimeout(700)
      expect((await focused()) === "New pricing page", `removed the last card and focus is on ${await focused()}`)
      for (const n of await names()) { await remove(n); await page.waitForTimeout(700) }
      expect(await live.getByText("No projects yet").isVisible(), "no cards left but no empty state")
      expect(await page.evaluate(() => document.activeElement !== document.body), "focus is lost after removing every card")
    }),
    run("does not steal focus", {}, async ({ page, button, remove, focused }) => {
      await remove("Product photos")
      await button("By name").focus()
      await page.waitForTimeout(700)
      expect((await focused()) === "By name", "focus moved to another button and the grid pulled it back")
    }),
    run("window resize", {}, async ({ page, live, card, button, remove }) => {
      await page.setViewportSize({ width: 800, height: 1000 })
      await page.waitForTimeout(500)
      expect((await live.getByRole("listitem").evaluateAll((all) => all.filter((e) => e.getAnimations().some((a) => a.id === "glide")).length)) === 0, "cards slide on window resize")
      await page.setViewportSize({ width: 390, height: 1000 })
      await page.waitForTimeout(500)
      const x = (await card("New pricing page").boundingBox()).x
      let drift = 0
      await button("Shuffle").click()
      for (let i = 0; i < 5; i++) { drift = Math.max(drift, Math.abs((await card("New pricing page").boundingBox()).x - x)); await page.waitForTimeout(40) }
      expect(drift < 2, `with one column the card slides ${Math.round(drift)}px sideways, old spots are remembered`)
    }),
    run("one card", {}, async ({ root }) => {
      const one = root.locator('[data-state="One card, not stretched"]')
      const [w, all] = [(await one.getByRole("listitem").boundingBox()).width, (await one.boundingBox()).width]
      expect(w < all * 0.6, "a single card stretches across the row")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async ({ page, button, remove, focused, names, track }) => {
      expect(between(await track("Product photos", () => button("Shuffle").click())) === 0, "cards still slide with reduced motion")
      await remove("New pricing page")
      await page.waitForTimeout(400)
      expect(!(await names()).includes("New pricing page"), "removed card stays with reduced motion")
      expect((await focused()) === "Model apartment", "focus is lost with reduced motion")
    }),
  ])
  return wrong
}
