// Empty state: starting, coming back, keyboard, busy, nothing to do, motion.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const shot = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-${name}.png`
  const run = async (name, options, body, theme = "light") => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const root = page.locator(`[data-theme=${theme}]`)
      const live = root.locator("[data-state]").first()
      const start = live.getByRole("button", { name: "Create project", exact: true })
      await start.waitFor()
      await page.waitForTimeout(900)
      await body(page, { root, live, start, at: (n) => root.locator(`[data-state="${n}"]`) })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }

  await Promise.all([
    ...["light", "dark"].map((theme) => run(`hover ${theme}`, {}, async (page, { live, start }) => {
      const before = await start.boundingBox()
      await start.hover()
      await page.waitForTimeout(900)
      const after = await start.boundingBox()
      expect(Math.abs(before.y - after.y) < 1 && Math.abs(before.x - after.x) < 1, "button moves on hover")
      await live.screenshot({ path: shot(`hover-${theme}`) })
    }, theme)),
    run("fan out", {}, async (page, { live, start, at }) => {
      const wide = (el) => el.evaluate((e) => Math.max(...[...e.querySelectorAll("svg[viewBox='0 0 160 120']")].map((s) => s.getBoundingClientRect().right)))
      const rest = await wide(live)
      await start.hover()
      await page.waitForTimeout(900)
      expect((await wide(live)) > rest + 8, "pictures do not fan out when the main button is hovered")
      expect(await at("Nothing found").locator(".lucide-search-x").isVisible(), "the given icon is not shown in the picture")
    }),
    run("start", {}, async (page, { live, start }) => {
      await start.click()
      await page.waitForTimeout(250)
      expect(await live.getByRole("button", { name: "Upload images" }).isDisabled(), "other actions are still enabled while creating")
      const card = live.getByRole("article")
      await card.waitFor()
      await page.waitForTimeout(600)
      expect((await live.getByText("No projects yet").count()) === 0, "empty state remains after a project exists")
      await card.getByRole("button", { name: /Actions for/ }).click()
      await page.getByRole("menuitem", { name: "Delete" }).click()
      await page.waitForTimeout(500)
      await page.getByRole("menuitem", { name: "Delete", exact: true }).click()
      await start.waitFor()
      expect(await start.isEnabled(), "button is still locked after returning to the empty state")
    }),
    run("keyboard", {}, async (page, { live, start }) => {
      await start.focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await page.waitForTimeout(500)
      await live.screenshot({ path: shot("keyboard") })
      await page.keyboard.press("Enter")
      expect(await live.getByRole("article").waitFor().then(() => true, () => false), "Enter does not create a project")
    }),
    run("nothing to do", {}, async (page, { at }) => {
      expect((await at("Nothing to do").getByRole("button").count()) === 0, "buttons are shown with nothing to do")
    }),
    run("creating", {}, async (page, { at }) => {
      expect((await at("Creating").getByRole("button", { disabled: false }).count()) === 0, "a button is still enabled while creating")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async (page, { live, start }) => {
      await start.hover()
      await page.waitForTimeout(40)
      expect((await live.evaluate((el) => el.getAnimations({ subtree: true }).length)) === 0, "still animates with reduced motion")
    }),
  ])
  return wrong
}
