// Project card: opening, the menu never opens the card, delete, duplicate, keyboard, hover, broken image.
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
      const open = live.getByRole("button", { name: "Spring launch", exact: true })
      const card = live.getByRole("article").first()
      const dots = live.getByRole("button", { name: "Actions for Spring launch", exact: true })
      await open.waitFor()
      await page.waitForTimeout(500)
      await body(page, { root, live, open, card, dots, item: (n) => page.getByRole("menuitem", { name: n, exact: true }), said: (t) => live.getByText(t, { exact: true }).first() })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }

  await Promise.all([
    ...["light", "dark"].map((theme) => run(`hover ${theme}`, {}, async (page, { live, card, dots }) => {
      const before = [await card.boundingBox(), await dots.boundingBox()]
      await card.hover({ position: { x: 60, y: 60 } })
      await page.waitForTimeout(600)
      const after = [await card.boundingBox(), await dots.boundingBox()]
      expect(before.every((b, i) => Math.abs(b.y - after[i].y) < 1 && Math.abs(b.height - after[i].height) < 1), "card or menu button moves on hover")
      await live.screenshot({ path: shot(`hover-${theme}`) })
      await dots.click()
      await page.waitForTimeout(500)
      await live.screenshot({ path: shot(`menu-${theme}`) })
    }, theme)),
    run("open", {}, async (page, { card, said }) => {
      await card.click({ position: { x: 60, y: 60 } })
      expect(await said("Opened Spring launch").waitFor().then(() => true, () => false), "clicking the image does not open the project")
    }),
    run("single image", {}, async (page, { root }) => {
      const one = root.locator('[data-state="Single image"]')
      const card = one.getByRole("article")
      await card.scrollIntoViewIfNeeded()
      const frame = card.locator("img").locator("xpath=../..")
      const [before, small] = [await frame.boundingBox(), await card.locator("img").boundingBox()]
      await card.hover({ position: { x: 60, y: 60 } })
      await page.waitForTimeout(700)
      const [after, big] = [await frame.boundingBox(), await card.locator("img").boundingBox()]
      expect(Math.abs(before.y - after.y) < 1 && Math.abs(before.height - after.height) < 1, "single image: the frame lifts out of the tray on hover")
      expect(big.width > small.width * 1.05, "single image: the image does not zoom on hover")
      await one.screenshot({ path: shot("single-image") })
    }),
    run("card edges", {}, async (page, { card }) => {
      const missed = await card.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return [[0.5, 0.03], [0.03, 0.5], [0.97, 0.5], [0.3, 0.97]].filter(([x, y]) => !document.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest("[data-open]")).length
      })
      expect(missed === 0, `hit area misses ${missed} spots near the card edge`)
    }),
    run("menu", {}, async (page, { live, card, dots, item, said }) => {
      await dots.click()
      await item("Duplicate").click()
      await page.waitForTimeout(500)
      expect((await live.getByRole("article").count()) === 5, "duplicate makes no new card")
      await dots.click()
      await item("Delete").click()
      await page.waitForTimeout(500)
      await item("Delete").click()
      await page.waitForTimeout(700)
      expect((await live.getByRole("article").count()) === 4, "card remains after delete")
      expect((await live.getByText("Opened Spring launch").count()) === 0, "using the menu also opened the card")
    }),
    run("keyboard", {}, async (page, { open, dots, said }) => {
      await open.focus()
      await page.keyboard.press("Tab")
      expect(await dots.evaluate((el) => el === document.activeElement), "Tab from the name does not reach the menu button of the same card")
      await page.keyboard.press("Shift+Tab")
      await page.waitForTimeout(500)
      await page.screenshot({ path: shot("keyboard") })
      await page.keyboard.press("Enter")
      expect(await said("Opened Spring launch").waitFor().then(() => true, () => false), "Enter does not open the project")
    }),
    run("broken image", {}, async (page, { root }) => {
      const broken = root.locator('[data-state="Broken image"]')
      expect((await broken.locator("img").count()) === 0 && (await broken.locator("svg").count()) >= 2, "broken image shows no placeholder")
    }),
    run("no images", {}, async (page, { root }) => {
      const none = root.locator('[data-state="No images"]')
      expect((await none.locator("[aria-hidden] > svg").count()) === 3, "no images but not all three drawings are shown")
    }),
    run("touch", { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } }, async (page, { card, live }) => {
      const note = live.getByText("Edited today", { exact: true })
      expect((await note.evaluate((el) => el.getBoundingClientRect().height > 10 && +getComputedStyle(el.parentElement).opacity > 0.9)), "extra detail is not visible on a touch screen")
      await card.screenshot({ path: shot("touch") })
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async (page, { card }) => {
      await card.hover({ position: { x: 60, y: 60 } })
      await page.waitForTimeout(40)
      expect((await card.evaluate((el) => el.getAnimations({ subtree: true }).length)) === 0, "card still animates with reduced motion")
    }),
  ])
  return wrong
}
