// Data table behaviour, on the light "live" part.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const ok = (yes, what) => yes || bad.push(what)
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(url)
  const live = page.locator("[data-theme=light] [data-state$='live']")
  await live.waitFor()
  await wait(700)
  const names = () => live.locator("tbody tr:not([inert]) td:nth-child(2)").allInnerTexts()
  const button = (name, exact = true) => live.getByRole("button", { name, exact })
  const tick = (i) => live.getByRole("checkbox").nth(i)
  const tray = () => live.locator(".rounded-tray").first().evaluate((n) => Math.round(n.getBoundingClientRect().bottom + scrollY))
  const heads = () => live.locator("thead").evaluate((n) => Math.round(n.getBoundingClientRect().top + scrollY))
  const sort = async (name) => {
    await live.locator("thead").getByRole("button", { name }).click()
    await wait(600)
  }

  const foot = await tray()
  const top = await heads()
  ok((await names()).length === 6, "the first page must have 6 rows")
  await button("Page 4").click(); await wait(600)
  ok((await names()).length === 5, "the last page must have 5 rows")
  ok(Math.abs((await tray()) - foot) <= 1, "the pager moves on the last page")
  ok(await button("Next page").getAttribute("aria-disabled"), "the next button is not locked on the last page")

  await sort("Customer")
  const all = await names()
  ok(all[0].includes("Ava Thompson"), `wrong sort order: ${all[0]}`)
  ok(await live.locator("th[aria-sort=ascending]").count() === 1, "aria-sort is missing")

  await tick(1).click(); await wait(400)
  ok(Math.abs((await tray()) - foot) <= 1 && Math.abs((await heads()) - top) <= 1, "picking a row shifts the table")
  await tick(3).click({ modifiers: ["Shift"] }); await wait(300)
  ok(await live.getByText("3 selected", { exact: true }).count() === 1, "Shift does not pick the whole range")
  await tick(0).click(); await wait(300)
  await button("Select all 23").click(); await wait(300)
  ok(await live.getByText("23 selected", { exact: true }).count() === 1, "select all 23 does not work")

  // Filtering after picking only counts the rows that still match.
  await button("Clear selection").click(); await wait(400)
  ok(await page.evaluate(() => document.activeElement?.getAttribute("role")) === "checkbox", "focus is lost after clearing the selection")
  await tick(1).click(); await tick(2).click(); await wait(300)

  await button("Export").click(); await wait(400)
  ok(await tick(1).getAttribute("aria-disabled") === "true" || await tick(1).getAttribute("data-disabled") !== null, "the selection can still change while running")
  await live.getByRole("alert").waitFor({ timeout: 3000 }).catch(() => bad.push("a failure is not reported"))
  await button("Try again").click(); await wait(1500)
  ok(await live.getByRole("alert").count() === 0, "retry does not finish")

  await tick(1).click(); await wait(400)
  const victim = (await names())[0]
  await button("Delete").click(); await wait(400)
  ok(await page.evaluate(() => document.activeElement?.textContent.includes("Cancel")), "asking to delete does not focus the Cancel button")
  await page.keyboard.press("Escape"); await wait(400)
  ok(await live.getByText("1 selected", { exact: true }).count() === 1, "Esc loses the selection")
  await button("Delete").click(); await wait(400)
  await button("Delete").click(); await wait(1700)
  ok(!(await names()).includes(victim), "the row is still there after deleting")
  ok((await names()).length === 6, "the page must be refilled to 6 rows after deleting")
  ok(Math.abs((await tray()) - foot) <= 1, "deleting moves the pager")

  await live.getByRole("searchbox").fill("nobody here"); await wait(400)
  ok(await live.getByText("Nothing matches").isVisible(), "the no results message is missing")
  ok(Math.abs((await tray()) - foot) <= 1, "the table shrinks when nothing matches")
  await button("Clear filters").click(); await wait(500)
  ok((await names()).length === 6, "clearing filters does not bring the rows back")
  await page.close()

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await phone.goto(url)
  const small = phone.locator("[data-theme=light] [data-state$='live']")
  await small.waitFor(); await wait(600)
  await small.getByRole("checkbox").nth(1).click(); await wait(400)
  await small.getByRole("button", { name: "Actions for 1 selected" }).click(); await wait(400)
  ok(await phone.getByRole("menuitem", { name: "Archive" }).isVisible(), "the action menu does not open on a phone")
  await phone.close()
  return bad
}
