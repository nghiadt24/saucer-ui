// Test the settings screen: every change shows on the bill first, then plan, people, profile, unpaid invoice, cancel and keep, delete, a full plan, look only, offline.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const base = url.replace(/#.*/, "")
  // Each situation opens its own page, so run only once.
  if (!url.includes("/full/light")) return bad
  const run = async (name, width, hash, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 }, locale: "en-US" })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const say = (text) => page.getByText(text).filter({ visible: true }).first().waitFor()
    const press = (label, exact = true) => page.getByRole("button", { name: label, exact }).filter({ visible: true }).first().click()
    const plan = (label) => page.getByRole("radio", { name: new RegExp(`^${label}`) }).click()
    const bill = page.getByRole(width > 1000 ? "complementary" : "dialog", { name: "Next bill" })
    const total = async (sum) => { await wait(500); const text = await bill.innerText(); ok(text.includes(sum), `the bill does not say ${sum}: ${text.replaceAll("\n", " ")}`) }
    try {
      await page.goto(`${base}#settings-screen/${hash}/light`, { timeout: 30000 })
      await page.getByRole("heading", { name: "Settings", exact: true }).first().waitFor(); await wait(500)
      await body({ page, ok, say, press, plan, bill, total })
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
      // On a phone the preview's own bar is taller than an app's would be, so there the page does scroll.
      if (width > 1000) ok(!(await page.evaluate(() => scrollY)), "the page around the screen scrolled")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n").slice(0, 3).join(" ")}`) }
    await page.close()
  }

  await run("change the plan", 1440, "full", async ({ page, ok, say, press, plan, bill, total }) => {
    await total("$72")
    await plan("Studio"); await total("$144"); await say("6 Team seats")
    await press("Undo"); await total("$72")
    ok(!(await page.getByRole("button", { name: "Confirm change" }).count()), "undone but still asks to confirm")
    await page.getByRole("switch", { name: "Pay yearly" }).click(); await total("$720")
    ok((await bill.innerText()).includes("A year, from"), "the bill does not say it is for a year")
    await plan("Studio"); await total("$1,440")
    await press("Confirm change"); await say("You are now on Studio"); await wait(500); await total("$1,440")
    ok(!(await page.getByRole("button", { name: "Confirm change" }).count()), "confirmed but still asks")
    ok(await page.getByRole("radio", { name: /^Free/ }).isDisabled(), "Free holds 3 but can be chosen with 6 people")
  })
  await run("people", 1440, "full", async ({ page, ok, say, press, total }) => {
    const box = page.getByLabel("Invite by email")
    await box.fill("tom@example.com"); await total("$72"); await press("Invite"); await say("Tom Okafor is already here")
    await box.fill("nope"); await page.keyboard.press("Enter"); await say("Write the full address")
    await box.fill("ana@example.com"); await total("$84"); await say("The person you are inviting")
    await page.keyboard.press("Enter"); await say("Invite sent to ana@example.com"); await wait(400); await total("$84")
    ok((await box.inputValue()) === "", "the box still holds the address that was invited")
    await page.getByRole("button", { name: "Actions for ana@example.com" }).click()
    await page.getByRole("menuitem", { name: "Take back invite" }).click(); await say("The link in the email stops working."); await page.getByRole("menuitem", { name: "Take back invite" }).last().click()
    await say("ana@example.com was removed"); await wait(500); await total("$72")
    ok(!(await page.getByRole("listitem").getByRole("button", { name: "Actions for Maya Lindqvist" }).count()), "the owner can be removed")
    await page.getByRole("combobox", { name: "Role of Priya Raman" }).click(); await page.getByRole("option", { name: /^Admin/ }).click(); await wait(900)
    ok((await page.getByRole("combobox", { name: "Role of Priya Raman" }).innerText()).includes("Admin"), "the role did not change")
  })
  await run("profile and emails", 1440, "full", async ({ page, ok, say, press }) => {
    const save = page.getByRole("button", { name: "Save", exact: true })
    ok(await save.isDisabled(), "nothing changed but it can be saved")
    await page.getByLabel("Name", { exact: true }).fill(""); await page.getByLabel("Email", { exact: true }).fill("maya"); await page.getByLabel("Name", { exact: true }).focus()
    await say("Write your name"); await say("Write the full address"); ok(await save.isDisabled(), "a wrong profile can be saved")
    await press("Undo"); ok((await page.getByLabel("Name", { exact: true }).inputValue()) === "Maya Lindqvist", "undo did not bring the name back")
    await page.getByLabel("Name", { exact: true }).fill("Maya L"); await page.keyboard.press("Enter"); await say("Profile saved")
    ok(await page.getByText("Maya L", { exact: true }).count(), "saved but the list has the old name")
    const digest = page.getByRole("switch", { name: /Weekly summary/ }); await digest.click(); await wait(100)
    ok(await digest.isChecked(), "the switch waits for the server"); await wait(900); ok(await digest.isChecked(), "the switch went back")
    await press("Show all 9"); await wait(500)
    ok((await page.getByRole("button", { name: /^Download the invoice/ }).filter({ visible: true }).count()) === 9, "not every invoice shows")
  })
  await run("cancel, keep and delete", 1440, "full", async ({ page, ok, say, press, plan, total }) => {
    await press("Cancel plan"); const ask = page.getByRole("alertdialog").or(page.getByRole("dialog"))
    await ask.getByRole("button", { name: "Keep Team" }).click(); await wait(500); ok(!(await ask.count()), "keeping the plan did not close the question")
    await press("Cancel plan"); await ask.getByRole("button", { name: "Cancel plan" }).click(); await say("After that the workspace moves"); await wait(500); await total("$0")
    ok(!(await page.getByRole("button", { name: "Cancel plan" }).count()), "a cancelled plan can be cancelled again")
    await plan("Studio"); await total("$144"); await press("Undo"); await total("$0")
    await press("Keep Team"); await say("You are staying on Team"); await wait(400); await total("$72")
    await press("Delete"); const go = ask.getByRole("button", { name: "Delete workspace" })
    ok(await go.isDisabled(), "can be deleted without typing the name"); await ask.getByRole("textbox").fill("Northlight"); ok(await go.isEnabled(), "typing the name does not unlock it")
    await page.keyboard.press("Escape"); await wait(500); await press("Delete"); ok((await ask.getByRole("textbox").inputValue()) === "", "the typed name is still there the next time")
  })
  await run("pay what is late", 1440, "late", async ({ page, ok, say, press }) => {
    await say("is not paid"); await say("Not paid"); await press("Pay $72"); await say("Next payment on"); await wait(400)
    ok(!(await page.getByText("didn't go through").count()) && !(await page.getByText("Not paid", { exact: true }).count()), "paid but still said to be late")
  })
  await run("a full free plan", 1440, "free", async ({ page, ok, say, press, plan, total }) => {
    await say("Free holds 3 seats, and all are taken."); await total("$0"); await say("No card yet")
    ok(!(await page.getByRole("button", { name: "Cancel plan" }).count()), "a free plan can be cancelled")
    await plan("Team"); await total("$36")
    ok(!(await page.getByRole("button", { name: "Confirm change" }).count()), "a paid plan can start without a card")
    await press("Add card"); await press("Confirm change"); await say("You are now on Team"); await page.getByLabel("Invite by email").waitFor()
  })
  await run("look only", 1440, "look", async ({ page, ok, total }) => {
    await total("$80"); await total("-$19.50")
    ok((await page.getByRole("button").count()) === 2, `someone who may only look has these buttons: ${(await page.getByRole("button").allInnerTexts()).join(", ")}`)
    ok(!(await page.getByRole("switch").count()), "a yearly switch with no yearly price")
  })
  await run("on a phone", 390, "full", async ({ page, ok, say, press, plan, bill, total }) => {
    await plan("Studio"); await say("Not confirmed yet"); await press("Review"); await total("$144"); await wait(400)
    await bill.getByRole("button", { name: "Confirm change" }).click(); await say("You are now on Studio"); await wait(700)
    ok(!(await bill.count()), "confirmed but the sheet stays open")
    // The message lies over the bar for a few seconds, and stays while the pointer is on it.
    await page.mouse.move(0, 0)
    await page.locator("[data-toast]").waitFor({ state: "detached", timeout: 8000 }); await press("See bill"); await say("Next payment on"); await total("$144")
    await page.keyboard.press("Escape"); await wait(500); ok(!(await bill.count()), "Escape does not close the bill")
  })
  await run("resize halfway", 1440, "full", async ({ page, say, plan, bill, total }) => {
    await plan("Studio"); await total("$144"); await page.setViewportSize({ width: 700, height: 860 }); await say("Not confirmed yet")
    await page.setViewportSize({ width: 1440, height: 860 }); await bill.waitFor(); await total("$144")
  })
  await run("offline", 1440, "offline", async ({ page, ok, say, press, plan, total }) => {
    await say("Settings didn't load"); await press("Try again"); await say("Next payment on"); await wait(300)
    await plan("Studio"); await press("Confirm change"); await say("Not changed. Nothing was charged."); await total("$144"); await press("Confirm change"); await say("You are now on Studio")
    await page.getByLabel("Invite by email").fill("ana@example.com"); await press("Invite"); await say("Not sent. Check your connection."); await press("Invite"); await say("Invite sent to")
    const comments = page.getByRole("switch", { name: "Comments and mentions" }); await comments.click(); await say("Comments and mentions wasn't changed"); ok(await comments.isChecked(), "it failed but the switch stayed over")
    // Base UI hides the error toast from screen readers until it is focused, because a separate copy is announced.
    await page.locator("[data-toast]").getByRole("button", { name: "Try again", includeHidden: true }).first().click(); await wait(1200); ok(!(await comments.isChecked()), "trying again did nothing")
  })
  return bad
}
