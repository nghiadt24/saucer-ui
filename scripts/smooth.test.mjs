// Smooth scrolling: on every page, without getting in the way of dialogs, scrolling frames or reduced motion.
export async function test(browser, origin) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const open = async (path, extra = {}) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: "en-US", ...extra })
    page.setDefaultTimeout(5000)
    page.on("pageerror", (e) => wrong.push(`${path}: ${e.message}`))
    await page.goto(origin + path, { timeout: 30000 })
    await page.getByRole("heading", { level: 1 }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)
    await page.mouse.move(640, 500)
    return page
  }
  const y = (page) => page.evaluate(() => Math.round(scrollY))
  const guard = (name, body) => body().catch((e) => wrong.push(`${name}: ${e.message.split("\n")[0]}`))

  await Promise.all([
    ...["/home.html", "/components", "/theming", "/projects"].map((path) => guard(path, async () => {
      const page = await open(path, { viewport: { width: 1280, height: path === "/projects" ? 420 : 800 } })
      await page.mouse.move(4, 300)
      expect(await page.evaluate(() => document.documentElement.classList.contains("lenis")), `${path}: no smooth scrolling`)
      const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      const seen = page.evaluate(async () => { const all = new Set(); const from = performance.now(); while (performance.now() - from < 1600) { all.add(Math.round(scrollY)); await new Promise(requestAnimationFrame) } return [...all] })
      await page.mouse.wheel(0, 400)
      const steps = await seen
      // A real jump has only 2 positions, start and end. A busy machine records few positions while gliding, so do not ask for more.
      expect(steps.length > 2, `${path}: the wheel jumps instead of gliding (${steps.length} positions)`)
      const end = Math.min(400, room)
      expect(Math.abs((await y(page)) - end) <= 2, `${path}: scrolled 400 and reached ${await y(page)}, expected ${end}`)
      await page.keyboard.press("End")
      await page.waitForTimeout(500)
      expect(Math.abs((await page.evaluate(() => scrollY + innerHeight - document.documentElement.scrollHeight))) <= 2, `${path}: the End key does not reach the bottom`)
      await page.close()
    })),
    guard("dialog", async () => {
      const page = await open("/components/dialog")
      await page.getByRole("button", { name: "Invite someone" }).click()
      await page.getByRole("dialog").waitFor()
      const before = await y(page)
      await page.mouse.move(1240, 700)
      await page.mouse.wheel(0, 600)
      await page.waitForTimeout(800)
      expect((await y(page)) === before, `the page behind an open dialog still scrolls from ${before} to ${await y(page)}`)
      await page.keyboard.press("Escape")
      await page.getByRole("dialog").waitFor({ state: "detached" })
      await page.mouse.wheel(0, 600)
      await page.waitForTimeout(1200)
      expect((await y(page)) > before + 300, "the page will not scroll again after closing the dialog")
      // Changing page mid-glide must leave the new page at the top.
      await page.mouse.wheel(0, 900)
      await page.waitForTimeout(80)
      await page.evaluate(() => { history.pushState(null, "", "/components/tabs"); dispatchEvent(new PopStateEvent("popstate")) })
      await page.getByRole("heading", { level: 1, name: "Tabs" }).waitFor()
      await page.waitForTimeout(900)
      expect((await y(page)) === 0, `changing page mid-glide stops at ${await y(page)}`)
      await page.close()
    }),
    guard("code frame", async () => {
      const page = await open("/components/action-menu")
      const code = page.getByRole("region", { name: /^Code/ }).first()
      await code.scrollIntoViewIfNeeded()
      await page.waitForTimeout(300)
      const before = await y(page)
      await code.hover()
      await page.mouse.wheel(0, 60)
      await page.waitForTimeout(600)
      expect((await code.evaluate((e) => e.scrollTop)) > 0 && (await y(page)) === before, "the wheel over a code frame does not scroll the frame")
      await page.close()
    }),
    guard("back to top", async () => {
      const page = await open("/home.html")
      await page.mouse.wheel(0, 1200)
      await page.waitForTimeout(1300)
      await page.getByRole("banner").getByRole("link", { name: "Saucer" }).click()
      await page.waitForTimeout(2200)
      expect((await y(page)) <= 80, `clicking the Saucer name leaves the page at ${await y(page)}`)
      await page.close()
    }),
    guard("reduced motion", async () => {
      const page = await open("/theming", { reducedMotion: "reduce" })
      expect(!(await page.evaluate(() => document.documentElement.classList.contains("lenis"))), "smooth scrolling still runs with motion off")
      await page.mouse.wheel(0, 300)
      await page.waitForTimeout(300)
      expect((await y(page)) === 300, "cannot scroll with motion off")
      await page.close()
    }),
  ])
  return wrong
}
