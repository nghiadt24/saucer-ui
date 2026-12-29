// Accordion: one open at a time, several, keys, the locked row, the open row pulling free, text in closed rows.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 390].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const rows = state("live").getByRole("button")
      const open = (row) => row.getAttribute("aria-expanded").then((v) => v === "true")
      await rows.first().waitFor()
      ok(await open(rows.nth(0)), "the first row does not start open")
      await rows.nth(2).click(); await wait(500)
      ok((await open(rows.nth(2))) && !(await open(rows.nth(0))), "opening one row does not close the other")
      const gap = async (a, b) => { const [x, y] = [await rows.nth(a).boundingBox(), await rows.nth(b).boundingBox()]; return y.y - x.y - x.height }
      ok((await gap(0, 1)) < 3 && (await gap(1, 2)) > 6, "the open row does not pull free, or closed rows are apart")
      await rows.nth(2).focus(); await page.keyboard.press("Tab")
      ok(await rows.nth(3).evaluate((e) => e === document.activeElement), "Tab does not move to the next row")
      await page.keyboard.press("Enter"); await wait(500); ok(await open(rows.nth(3)), "Enter does not open the row")
      await page.keyboard.press("Enter"); await wait(500); ok(!(await open(rows.nth(3))), "Enter does not close the row")
      ok((await state("live").getByText("They roll over", { exact: false }).count()) === 1, "closed answers are not in the page, so the browser cannot find them")
      ok(!(await state("live").getByText("They roll over", { exact: false }).isVisible()), "a closed answer can be seen")

      const many = state("Several open, one locked")
      await many.getByRole("button", { name: "Payment" }).click(); await wait(500)
      ok((await many.getByRole("button", { expanded: true }).count()) === 2, "multiple does not keep two rows open")
      await many.getByRole("button", { name: "Gift wrap" }).click({ force: true }); await wait(100)
      ok(!(await open(many.getByRole("button", { name: "Gift wrap" }))), "the locked row opens")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
