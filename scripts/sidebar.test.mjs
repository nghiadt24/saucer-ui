// Tests how Sidebar behaves, with the Sheet inside it, on the light "live" part.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const ok = (yes, what) => yes || bad.push(what)
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(4000)
  try {
    await page.goto(url)
    const live = page.locator("[data-theme=light] [data-state$='live']")
    await live.waitFor()
    await wait(600)
    const main = live.locator("main")
    const left = () => main.evaluate((n) => Math.round(n.getBoundingClientRect().left))
    const link = (name) => live.locator("aside, aside ~ div").getByRole("button", { name, exact: true }).and(page.locator(":not([inert] *)"))
    const title = () => main.getByRole("heading").first().innerText()

    await link("Reports").click(); await wait(500)
    ok((await title()) === "Reports", "pressing an item does not change the page")
    ok((await live.locator("[aria-current=page]:not([inert] *)").count()) === 1, "there must be exactly one open item")

    const wide = await left()
    await page.keyboard.press("ControlOrMeta+b"); await wait(700)
    const thin = await left()
    ok(thin < wide - 100, `⌘B does not collapse (${wide} to ${thin})`)
    await page.keyboard.press("ControlOrMeta+b"); await wait(700)
    ok((await left()) === wide, "reopening does not put the page back")

    // Collapsing with the button moves focus to the open section, pressing that section opens it again.
    await live.getByRole("button", { name: "Collapse sidebar" }).click(); await wait(700)
    ok((await left()) === thin, "the collapse button does not work")
    ok((await page.evaluate(() => document.activeElement?.textContent)) === "Work", "focus does not move to the open section after collapsing")
    await page.keyboard.press("Enter"); await wait(700)
    ok((await left()) === wide, "cannot reopen from the section rail")

    // Changing section only changes the list, the page stays put.
    await live.getByRole("button", { name: "Settings", exact: true }).click(); await wait(500)
    ok(await link("Plan and billing").isVisible(), "changing section does not change the list")
    ok((await title()) === "Reports", "changing section also changed the page")
    await live.getByRole("button", { name: "Work", exact: true }).click(); await wait(500)

    // Sheet
    await link("Customers").click(); await wait(400)
    await main.getByRole("button", { name: "Edit details" }).click(); await wait(600)
    const sheet = page.getByRole("dialog", { name: "Edit customer" })
    ok(await sheet.isVisible(), "the Sheet does not open")
    const box = await sheet.boundingBox()
    ok(box && box.x + box.width <= 1440 && box.x > 700, "the Sheet is not against the right edge")
    await page.keyboard.press("Escape"); await wait(500)
    ok(!(await sheet.count()), "Esc does not close the Sheet")
    ok((await page.evaluate(() => document.activeElement?.textContent)) === "Edit details", "focus does not return to the opening button after closing the Sheet")
  } catch (e) { bad.push(e.message.split("\n").slice(0, 2).join(" ")) }
  await page.close()

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  phone.setDefaultTimeout(4000)
  try {
    await phone.goto(url)
    const small = phone.locator("[data-theme=light] [data-state$='live']")
    await small.waitFor(); await wait(500)
    ok(!(await small.locator("aside").isVisible()), "the phone still shows the sidebar")
    await small.getByRole("button", { name: "Open menu" }).click(); await wait(600)
    const menu = phone.getByRole("dialog", { name: "Cloud Shop" })
    ok(await menu.isVisible(), "the phone cannot open the menu")
    await menu.getByRole("button", { name: "Reports" }).click(); await wait(600)
    ok(!(await menu.count()), "the Sheet stays open after picking an item")
    ok((await small.locator("main").getByRole("heading").first().innerText()) === "Reports", "picking in the Sheet does not change the page")
    await small.getByRole("button", { name: "Open menu" }).click(); await wait(500)
    await phone.setViewportSize({ width: 900, height: 844 }); await wait(700)
    ok(!(await menu.count()), "the Sheet stays open after widening the screen")
  } catch (e) { bad.push(`phone: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
  await phone.close()
  return bad
}
