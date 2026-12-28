/** Required behaviour of the select menu. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const file = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-open-${name}.png`

  await Promise.all([["light", 1440], ["dark", 1440], ["light", 390]].map(async ([theme, width]) => {
    const where = `${theme} ${width}`
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    // Notes when the shown name starts to move.
    await page.addInitScript(() => addEventListener("transitionrun", (e) => { if (e.target.matches("[role=combobox] > span")) window.moved = true }, true))
    await page.goto(url)
    const panel = page.locator(`[data-theme=${theme}]`)
    const trigger = panel.locator("[data-state]").first().getByRole("combobox", { name: "Model" })
    await trigger.waitFor()
    await page.waitForTimeout(300)
    await trigger.scrollIntoViewIfNeeded()
    expect(!(await page.evaluate(() => window.moved)), `${where}: the chosen name moves when the page opens`)
    const before = await trigger.boundingBox()
    await trigger.click()
    await page.waitForTimeout(300)
    const list = page.locator(`[id="${await trigger.getAttribute("aria-controls")}"]`)
    const popup = page.locator("[data-open]").filter({ has: list }).last()
    await popup.waitFor()

    expect(await popup.evaluate((el, t) => el.closest("[data-theme]")?.dataset.theme === t, theme), `${where}: menu opened outside the theme area`)
    const box = await popup.boundingBox()
    expect(box.x >= 0 && box.x + box.width <= width, `${where}: menu overflows the screen`)
    // offsetHeight ignores the scale effect on open.
    const height = await popup.evaluate((el) => el.offsetHeight)
    const after = await trigger.boundingBox()
    expect(before.x === after.x && before.y === after.y && before.width === after.width, `${where}: button jumped on open`)
    await page.screenshot({ path: file(`${theme}-${width}`) })

    await page.keyboard.press("ArrowDown")
    expect((await popup.evaluate((el) => el.offsetHeight)) === height, `${where}: menu height changed while moving`)
    await page.keyboard.press("Enter")
    await list.waitFor({ state: "hidden" })
    const kept = async () => (await trigger.textContent()).includes("Deep reasoning")
    expect(await kept(), `${where}: arrow keys and Enter did not choose`)
    expect(await trigger.evaluate((el) => el === document.activeElement), `${where}: focus lost after choosing`)

    await page.keyboard.press("Enter")
    await page.waitForTimeout(200)
    expect((await trigger.getAttribute("aria-expanded")) === "true", `${where}: Enter did not open the menu`)
    await page.keyboard.press("Escape")
    await page.waitForTimeout(200)
    expect((await trigger.getAttribute("aria-expanded")) === "false", `${where}: Escape did not close the menu`)
    expect(await kept(), `${where}: Escape changed the choice`)

    await trigger.click()
    await page.waitForTimeout(300)
    const locked = page.locator(`[id="${await trigger.getAttribute("aria-controls")}"]`).getByRole("option", { name: /Research/ })
    expect((await locked.getAttribute("aria-disabled")) === "true", `${where}: disabled option is not reported as disabled`)
    await locked.click({ force: true })
    expect(await kept(), `${where}: disabled option could be chosen`)
    await page.keyboard.press("Escape")

    // Picking the row that is already picked is not a change.
    const live = panel.locator("[data-picks]")
    const pick = async (name) => { await live.getByRole("combobox").click(); await page.waitForTimeout(300); await page.getByRole("option", { name }).click(); await page.waitForTimeout(300) }
    await pick(/Deep reasoning/); await pick(/Deep reasoning/)
    expect((await live.getAttribute("data-picks")) === "1", `${where}: picking the same option again counts as a change`)

    expect(await page.evaluate(() => window.moved), `${where}: the new name does not rise after a choice`)

    const long = panel.getByRole("combobox", { name: "Project" })
    await long.click()
    await page.waitForTimeout(300)
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown")
    await page.waitForTimeout(100)
    const active = await page.evaluate(() => {
      const el = document.activeElement
      const list = el.closest("[role=listbox]")
      if (!list) return "focus is not inside the list"
      const [a, b] = [el.getBoundingClientRect(), list.getBoundingClientRect()]
      return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 ? "" : "the highlighted row is hidden"
    })
    expect(!active, `${where}: long list, ${active}`)
    await page.screenshot({ path: file(`long-${theme}-${width}`) })
    await page.close()
  }))

  // Touch: the hint sits under each name and the bottom tray disappears.
  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await touch.newPage()
  await page.goto(url)
  await page.locator("[data-theme=light] [data-state]").first().getByRole("combobox", { name: "Model" }).tap()
  await page.waitForTimeout(300)
  const hints = await page.getByRole("option").evaluateAll((els) => els.map((el) => el.querySelector("span span:last-child").getBoundingClientRect().height))
  expect(hints.length === 4 && hints.every((h) => h > 10), "touch: hint does not show under the name")
  expect(!(await page.locator("[data-slot=hint]").isVisible()), "touch: hint tray still shows")
  await page.screenshot({ path: file("touch") })
  await page.getByRole("option", { name: /Quick/ }).tap()
  expect(await page.getByRole("combobox", { name: "Model" }).first().textContent() === "Quick", "touch: tap did not choose")
  await touch.close()
  return wrong
}
