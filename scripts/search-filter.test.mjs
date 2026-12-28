// Search and filter: typing without accents, filtering, removing filters, clearing text, keyboard, reduced motion.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const shot = (name) => `.shots/search-filter-${name}.png`
  const run = async (name, options, body, theme = "light") => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options })
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const live = page.locator(`[data-theme=${theme}] [data-state]`).first()
      const input = live.locator("input[type=search]")
      const names = () => live.locator("li:not([inert]) [data-open]").allTextContents()
      const only = async (list, message) => {
        await page.waitForTimeout(600)
        const now = await names()
        expect(now.join() === list.join(), `${message}: got [${now.join(", ")}]`)
      }
      // Turns one option in the Filter menu on or off.
      const pick = async (n) => {
        const menu = page.getByRole("menu")
        if (!(await menu.isVisible())) await live.getByRole("button", { name: /^Filter/ }).click()
        await page.getByRole("menuitemcheckbox", { name: n, exact: true }).click()
      }
      const close = async () => { await page.keyboard.press("Escape"); await page.waitForTimeout(300) }
      await input.waitFor()
      await page.waitForTimeout(500)
      await body({ page, live, input, only, pick, close })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }

  await Promise.all([
    run("search", {}, async ({ page, live, input, only }) => {
      await input.fill("creme brulee")
      await only(["Crème brûlée ad"], "typing without accents")
      await input.fill("ĐÀ NẴNG")
      await only(["Đà Nẵng client summit"], "typing in capitals")
      await input.fill("zzz")
      await only([], "typing a word that matches nothing")
      expect(await live.getByText("No projects match").isVisible(), "nothing found but no message")
      expect(await live.getByText("0 results").isVisible(), "nothing found but 0 results is not shown")
      await live.getByRole("button", { name: "Clear search" }).click()
      await page.waitForTimeout(600)
      expect((await live.locator("li:not([inert])").count()) === 6, "clearing the text does not bring everything back")
      expect(await input.evaluate((e) => e === document.activeElement), "focus does not return to the field after clearing")
    }),
    ...["light", "dark"].map((theme) => run(`filter ${theme}`, {}, async ({ page, live, only, pick, close }) => {
      await pick("Photos")
      await only(["Product photos", "Model apartment"], "filter Photos")
      await pick("Films")
      await only(["Crème brûlée ad", "Product photos", "Model apartment", "Đà Nẵng client summit"], "options in one group must be or")
      await pick("This week")
      await only(["Crème brûlée ad", "Product photos"], "groups must be and")
      await page.screenshot({ path: shot(`filter-${theme}`) })
      await pick("Films")
      await only(["Product photos"], "pressing Films again removes it")
      await close()
      await live.screenshot({ path: shot(`filter-done-${theme}`) })
    }, theme)),
    run("search with filter", {}, async ({ page, live, input, only, pick, close }) => {
      await pick("Pages")
      await close()
      await input.fill("month")
      await only(["Monthly newsletter"], "filtering and searching together")
      expect((await input.inputValue()) === "month", "search text is lost")
      await page.mouse.click(700, 980)
      await page.waitForTimeout(300)
      expect((await input.inputValue()) === "month", "search text is lost on an outside click")
      await live.getByRole("button", { name: "Remove filter Pages" }).click()
      await page.waitForTimeout(400)
      expect(await input.evaluate((e) => e === document.activeElement), "focus is lost after removing a chip")
      expect((await live.getByRole("button", { name: "Remove filter Pages" }).count()) === 0, "chip remains after removing it")
    }),
    run("keyboard", {}, async ({ page, live, input, only }) => {
      await input.focus()
      await page.keyboard.press("Tab")
      await page.keyboard.press("Enter")
      await page.waitForTimeout(400)
      await page.keyboard.press("Enter")
      await only(["Product photos", "Model apartment"], "turning a filter on by keyboard")
      expect(await page.getByRole("menu").isVisible(), "menu closes after turning an option on")
      await page.keyboard.press("End")
      await page.keyboard.press("Enter")
      await page.waitForTimeout(500)
      expect((await live.locator("li:not([inert])").count()) === 6, "Clear filters does not work by keyboard")
    }),
    run("Enter in the field", {}, async ({ page, live, input }) => {
      await input.click()
      await page.keyboard.type("photo")
      await page.keyboard.press("Enter")
      await page.waitForTimeout(400)
      expect((await input.inputValue()) === "photo", "Enter turns the typed text into a filter")
      expect((await live.getByRole("button", { name: "Remove filter Photos" }).count()) === 0, "Enter turns a filter on")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async ({ page, live, pick, close, only }) => {
      await pick("Photos")
      await only(["Product photos", "Model apartment"], "reduced motion")
      await pick("Photos")
      await close()
      await page.waitForTimeout(300)
      expect((await live.getByRole("button", { name: "Remove filter Photos" }).count()) === 0, "chip does not leave with reduced motion")
    }),
    run("touch", { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } }, async ({ page, only, pick }) => {
      await pick("Photos")
      await only(["Product photos", "Model apartment"], "filtering on a phone")
      await page.screenshot({ path: shot("touch") })
    }),
  ])
  return wrong
}
