// Command menu in the live box: open by key, search without accents, keyboard, subgroups, failed command and retry, focus.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 390].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    let step = "open the page"
    try {
      await page.goto(url, { timeout: 30000 })
      const live = page.locator("[data-state]").first()
      const opener = live.getByRole("button", { name: /Search or run a command/ })
      const box = page.getByRole("dialog")
      const input = box.getByRole("combobox")
      const on = () => box.locator("[aria-selected=true]")
      const name = async () => (await on().innerText()).split("\n").find((l) => l.trim().length > 2)
      const mark = () => box.evaluate((d) => { const a = d.querySelector("[aria-selected=true]").getBoundingClientRect(), b = d.querySelector("[role=listbox] > span").getBoundingClientRect(); return Math.abs(a.top - b.top) + Math.abs(a.height - b.height) })
      const said = (text) => live.getByRole("status").getByText(text).waitFor()
      const gone = () => box.waitFor({ state: "detached" })
      await opener.waitFor()

      step = "⌘K opens and closes"
      await opener.focus()
      await page.keyboard.press("Meta+k"); await input.waitFor()
      ok((await page.getByRole("dialog").count()) === 1, "one ⌘K opens two menus")
      ok(await input.evaluate((e) => e === document.activeElement), "focus is not in the field after opening")
      await page.keyboard.press("Control+k"); await gone()
      ok(await opener.evaluate((e) => e === document.activeElement), "focus does not go back after closing")

      step = "search without accents"
      await page.keyboard.press("Meta+k"); await input.fill("da nang")
      ok((await name()) === "Send Đà Nẵng invoices", `typing "da nang" gives "${await name()}"`)
      ok((await input.getAttribute("aria-activedescendant")) === (await on().getAttribute("id")), "activedescendant does not point at the selected row")

      step = "input method still composing"
      await input.evaluate((e) => e.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true })))
      await wait(150)
      ok(!(await box.locator("[role=option][aria-busy=true]").count()), "Enter from the input method runs the command")

      step = "failed command, then retry"
      await page.keyboard.press("Enter")
      await box.locator("[role=option][aria-busy=true]").waitFor({ state: "attached" })
      await page.keyboard.press("Enter")
      await box.getByText("That didn't work. Check your connection").first().waitFor({ state: "attached" })
      ok(await input.isVisible(), "the command failed but the menu closed")
      await page.keyboard.press("Enter"); await gone(); await said("Sent 18 invoices")

      step = "subgroup"
      await page.keyboard.press("Meta+k"); await input.fill("appearance")
      await page.keyboard.press("Enter")
      await box.getByRole("option", { name: "Match device" }).waitFor()
      ok((await input.inputValue()) === "" && (await box.getByRole("option").count()) === 3, "the list is wrong inside the subgroup")
      await page.keyboard.press("Backspace")
      await box.getByRole("option", { name: "Create order" }).waitFor()
      await input.fill("night")
      ok(/Dark/.test(await on().innerText()) && /Change appearance/.test(await on().innerText()), "searching from outside does not find the command in the subgroup")
      await page.keyboard.press("Enter"); await gone(); await said("Switched to dark")

      step = "back to the group just entered"
      await page.keyboard.press("Meta+k"); await input.waitFor()
      await box.getByRole("option", { name: "Products", exact: true }).click()
      await box.getByRole("option", { name: "Oak wood chair" }).waitFor()
      await box.getByRole("button", { name: "Back: Products" }).click()
      await box.getByRole("option", { name: "Go to" }).waitFor()
      ok(/Products/.test(await on().innerText()), "going back does not land on the group just entered")
      ok(await input.evaluate((e) => e === document.activeElement), "focus is lost after going back with the mouse")

      step = "asking the server"
      // The waiting text lives only half a second, so the page records it itself, whatever the machine speed.
      await box.evaluate((d) => { window.waited = false; new MutationObserver(() => { window.waited ||= d.innerText.includes("Looking…") }).observe(d, { childList: true, subtree: true }) })
      await input.fill("zzzz")
      await box.getByText("Nothing matches").waitFor()
      ok(await page.evaluate(() => window.waited), "asking the server without a waiting text")
      await input.fill("ord")
      ok((await name()) === "Create order" || /order/.test(await name()), "built-in commands are hidden while asking the server")
      await box.getByRole("option", { name: "Order 1042" }).waitFor()
      await input.fill("zzzz"); await page.keyboard.press("Enter")
      ok(!(await box.locator("[aria-selected=true]").count()), "results for the old text can still be picked")
      await box.getByText("Nothing matches").waitFor()
      await page.keyboard.press("Escape"); await gone()

      step = "command that opens another dialog"
      await page.keyboard.press("Meta+k"); await input.fill("invite"); await page.keyboard.press("Enter")
      const mail = page.getByRole("textbox", { name: "Email address" })
      await mail.waitFor(); await wait(600)
      ok(await mail.evaluate((e) => e === document.activeElement), "dialog opened by a command does not hold focus")
      ok((await page.getByRole("dialog").count()) === 1, "the command menu is still under the dialog")
      await page.keyboard.press("Escape"); await gone()
      ok(await opener.evaluate((e) => e === document.activeElement), "focus is dropped after closing the dialog")

      step = "moving by keyboard"
      await page.keyboard.press("Meta+k"); await input.waitFor(); await wait(400)
      const first = await name()
      ok((await mark()) < 2, `just opened, the highlight is off by ${await mark()}px`)
      await page.keyboard.press("ArrowUp"); await wait(250)
      const inside = () => on().evaluate((e) => { const a = e.getBoundingClientRect(), b = e.closest("[role=listbox]").getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 })
      ok(await inside(), "the selected row is out of view")
      ok((await mark()) < 2, `the highlight is off by ${await mark()}px`)
      await page.keyboard.press("ArrowDown"); await wait(250)
      ok((await name()) === first, "down from the last row does not go to the first")

      step = "mouse at rest"
      const spot = await box.getByRole("option").nth(2).boundingBox()
      await page.mouse.move(spot.x + 40, spot.y + 10); await page.mouse.move(spot.x + 60, spot.y + 12); await wait(200)
      const hovered = await name()
      ok(hovered !== first, "pointing does not select the row")
      await page.keyboard.press("ArrowDown"); await wait(300)
      ok((await name()) !== hovered, "a resting mouse steals the selection")

      step = "no results"
      await input.fill("zzzz")
      await box.getByText("Nothing matches “zzzz”").waitFor()
      await page.keyboard.press("Enter")
      await box.getByRole("button", { name: "Clear search" }).last().click()
      ok(await input.evaluate((e) => e === document.activeElement && !e.value), "focus is lost after clearing the text")
      await page.keyboard.press("Escape"); await gone()

      step = "editor field"
      await page.evaluate(() => { const d = document.createElement("div"); d.contentEditable = "true"; d.id = "editor"; document.body.append(d); d.focus() })
      await page.keyboard.press("Meta+k"); await wait(250)
      ok(!(await box.count()), "takes ⌘K away from the editor")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}, ${step}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))

  // Touch has no keys and no hover: the note sits under the name, and a failed command still shows its message.
  const phone = await browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true })
  const page = await phone.newPage()
  page.setDefaultTimeout(6000)
  try {
    await page.goto(url, { timeout: 30000 })
    await page.getByRole("button", { name: /Search or run a command/ }).first().tap()
    const box = page.getByRole("dialog")
    await box.locator("span:visible", { hasText: /^18 customers will get an email$/ }).waitFor()
    await box.getByRole("option", { name: /Send Đà Nẵng invoices/ }).tap()
    await box.locator("p:visible", { hasText: "That didn't work. Check your connection" }).waitFor()
  } catch (e) { bad.push(`touch: ${e.message.split("\n")[0]}`) }
  await phone.close()
  return bad
}
