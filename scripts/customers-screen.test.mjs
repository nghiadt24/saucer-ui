// Test the customers screen: open and close the detail, keep the place in the table, edit, delete the open customer, send a reminder, add a customer, offline.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const base = url.replace(/#.*/, "")
  // Each situation opens its own page, so run only once.
  if (!url.includes("/full/light")) return bad
  const run = async (name, width, hash, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 } })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const opener = (who) => page.locator("[data-opener]", { hasText: who })
    const say = (text) => page.getByText(text).first().waitFor()
    try {
      await page.goto(`${base}#customers-screen/${hash}/light`, { timeout: 30000 })
      await page.getByRole("heading", { name: "Customers", exact: true }).first().waitFor(); await wait(500)
      await body({ page, ok, opener, say, detail: page.getByText("Activity", { exact: true }) })
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }
  const close = (page) => page.getByRole("button", { name: "Close", exact: true }).click()
  await Promise.all([1440, 390].map((width) => run("open and close", width, "full", async ({ page, ok, opener, detail }) => {
    // The checkbox does not open the customer.
    await page.locator("tr[data-row] [role=checkbox]").first().click()
    ok(!(await detail.count()), "pressing the checkbox opened the customer")
    await page.locator("tr[data-row] [role=checkbox]").first().click()
    await page.getByRole("button", { name: "Next page" }).click(); await wait(500)
    const row = page.locator("tr[data-row]").nth(2)
    const who = await row.locator("[data-opener]").innerText()
    await row.locator("td").nth(2).click()
    await detail.waitFor(); await wait(500)
    await close(page); await wait(600)
    ok(!(await detail.isVisible().catch(() => false)), "closed but the detail is still there")
    ok(await opener(who).isVisible(), "after closing, the table went to another page")
    ok(await opener(who).evaluate((e) => e === document.activeElement), "after closing, focus did not return to the row")
  })))
  await run("edit then delete", 1440, "full", async ({ page, ok, opener, say, detail }) => {
    await opener("Chloé Martin").click(); await detail.waitFor()
    const remind = page.getByRole("button", { name: "Send a reminder" })
    await remind.click(); await say("Reminder sent to Chloé Martin"); await say("Got a payment reminder")
    await page.getByRole("button", { name: "Edit", exact: true }).click()
    const box = page.getByRole("dialog").filter({ hasText: "Edit customer" })
    await box.getByLabel("Email").fill("customer1@example.com")
    await box.getByText("Ava Thompson already uses this email.").waitFor()
    ok(await box.getByRole("button", { name: "Save" }).isDisabled(), "a taken email can still be saved")
    await box.getByLabel("Email").fill("chloe.new@example.com")
    await box.getByRole("button", { name: "Save" }).click(); await say("Changes saved")
    await box.waitFor({ state: "detached" })
    ok(await detail.isVisible(), "the detail closed after editing"); await say("chloe.new@example.com")
    await close(page); await wait(600)
    { await opener("Chloé Martin").click(); await detail.waitFor(); await wait(400) }
    await page.getByRole("button", { name: "Actions for Chloé Martin" }).click()
    await page.getByRole("menuitem", { name: "Delete" }).click()
    await page.getByRole("menuitem", { name: "Delete", exact: true }).click()
    await say("1 deleted"); await wait(700)
    ok(!(await opener("Chloé Martin").count()), "deleted but the row is still there")
    ok(!(await detail.isVisible().catch(() => false)), "deleted the open customer but the detail is still there")
  })
  await run("browse with keys", 1440, "full", async ({ page, ok, opener, detail }) => {
    await opener("Ava Thompson").click(); await detail.waitFor()
    await page.keyboard.press("ArrowDown"); await wait(400)
    ok(await page.getByRole("complementary", { name: "Chloé Martin" }).count(), "arrow down did not move to the next customer")
    ok(await opener("Ava Thompson").isVisible(), "opening the panel lost the name column")
  })
  await run("resize and ⌘K", 1440, "full", async ({ page, ok, detail }) => {
    await page.keyboard.press("Meta+k")
    await page.getByRole("combobox").last().fill("chloe"); await page.keyboard.press("Enter")
    await page.getByRole("complementary", { name: "Chloé Martin" }).waitFor()
    await page.setViewportSize({ width: 800, height: 860 })
    await page.getByRole("dialog", { name: "Chloé Martin" }).waitFor()
    await page.setViewportSize({ width: 1440, height: 860 })
    await page.getByRole("complementary", { name: "Chloé Martin" }).waitFor(); await wait(500)
    ok((await detail.count()) === 1, "two details after resizing")
    await page.getByRole("button", { name: "Close", exact: true }).focus(); await page.keyboard.press("Escape")
    await detail.waitFor({ state: "detached" })
  })
  await run("add a customer", 1440, "empty", async ({ page, ok, opener, say }) => {
    ok((await page.getByRole("button", { name: "Add customer" }).count()) === 1, "the empty screen has two add buttons")
    await page.getByRole("button", { name: "Add customer" }).click()
    const box = page.getByRole("dialog")
    await box.getByLabel("Name").fill("Lee"); await box.getByLabel("Email").fill("lee"); await box.getByLabel("Name").focus()
    await box.getByText("That email doesn't look right.").waitFor()
    await box.getByLabel("Email").fill("lee@example.com"); await box.getByRole("button", { name: "Add", exact: true }).click()
    await say("Lee added"); await opener("Lee").click(); await say("No invoices yet.")
    ok(!(await page.getByRole("button", { name: "Send a reminder" }).count()), "nothing is owed but there is a reminder button")
  })
  await run("offline", 1440, "offline", async ({ page, opener, say }) => {
    await page.getByRole("button", { name: "Try again" }).click()
    await opener("Chloé Martin").click()
    await page.getByRole("button", { name: "Send a reminder" }).click(); await say("The reminder wasn't sent")
    await page.getByRole("button", { name: "Try again" }).click(); await say("Reminder sent to Chloé Martin")
  })
  return bad
}
