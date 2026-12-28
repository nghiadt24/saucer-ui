/** Required behaviour of the dialog. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const file = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-${name}.png`

  await Promise.all([["light", 1440], ["dark", 1440], ["light", 390]].map(async ([theme, width]) => {
    const where = `${theme} ${width}`
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    await page.goto(url)
    const panel = page.locator(`[data-theme=${theme}]`)
    const button = (name) => panel.locator("[data-state]").getByRole("button", { name })
    const dialog = panel.locator("[role=dialog], [role=alertdialog]")
    const focused = () => page.evaluate(() => document.activeElement?.textContent || document.activeElement?.tagName)
    const inside = async (what) => {
      const b = await dialog.boundingBox()
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= 800, `${where}: ${what} runs off the screen`)
    }
    const open = async (name) => { await button(name).click(); await dialog.waitFor(); await page.waitForTimeout(650) }
    const closed = () => dialog.waitFor({ state: "detached", timeout: 2500 }).then(() => true, () => false)

    // Delete
    await open("Delete project")
    await page.screenshot({ path: file(`delete-${theme}-${width}`) })
    await inside("the delete dialog")
    expect((await dialog.getAttribute("role")) === "alertdialog", `${where}: the delete dialog is not announced as an alert`)
    expect((await focused()) === "Keep it", `${where}: focus is not on the way-out button`)
    expect(await dialog.evaluate((el) => !!el.getAttribute("aria-labelledby") && !!el.getAttribute("aria-describedby")), `${where}: missing a name or description for screen readers`)
    await page.mouse.click(4, 4)
    await page.waitForTimeout(250)
    expect((await dialog.count()) === 1, `${where}: pressing outside closed the delete dialog`)
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press("Tab")
      expect(await dialog.evaluate((el) => el.contains(document.activeElement)), `${where}: Tab left the dialog`)
    }
    const confirm = dialog.getByRole("button", { name: "Delete project" })
    const wide = () => confirm.evaluate((el) => el.offsetWidth)
    const before = await wide()
    await confirm.click()
    await page.waitForTimeout(100)
    expect(await confirm.isDisabled(), `${where}: it can be pressed again while running`)
    expect((await wide()) === before, `${where}: the button changes width while running`)
    await page.keyboard.press("Escape")
    await page.waitForTimeout(250)
    expect((await dialog.count()) === 1, `${where}: Escape closed the dialog while running`)
    expect(await closed(), `${where}: the dialog did not close when done`)
    await page.waitForTimeout(50)
    expect((await focused()) === "Delete project", `${where}: focus was lost after closing`)

    // With an input
    await open("Rename project")
    await page.screenshot({ path: file(`input-${theme}-${width}`) })
    expect((await focused()) === "INPUT", `${where}: focus did not go to the input`)
    await page.keyboard.press("Enter")
    expect(await closed(), `${where}: Enter in the input did not confirm`)
    await open("Rename project")
    await page.mouse.click(4, 4)
    expect(await closed(), `${where}: pressing outside did not close a normal dialog`)

    // Long
    await open("Read the terms")
    await page.screenshot({ path: file(`long-${theme}-${width}`) })
    await inside("the long dialog")
    const agree = dialog.getByRole("button", { name: "Agree" })
    const at = await agree.boundingBox()
    expect(at.y + at.height <= 800, `${where}: the button was pushed off the screen`)
    await dialog.getByText("When things change").last().scrollIntoViewIfNeeded()
    expect((await agree.boundingBox()).y === at.y, `${where}: scrolling the content moved the button`)
    await page.keyboard.press("Escape")
    expect(await closed(), `${where}: Escape did not close it`)

    // Error
    await open("Invite to team")
    await dialog.getByRole("button", { name: "Send invite" }).click()
    await dialog.getByRole("alert").waitFor()
    await page.waitForTimeout(100)
    await page.screenshot({ path: file(`error-${theme}-${width}`) })
    expect(await dialog.getByRole("button", { name: "Send invite" }).isEnabled(), `${where}: cannot retry after an error`)
    await dialog.getByRole("button", { name: "Cancel" }).click()
    expect(await closed(), `${where}: Cancel did not close it`)
    await page.close()
  }))
  return wrong
}
