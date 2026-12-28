/** Required behaviour of the text field. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const file = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-${name}.png`

  await Promise.all([["light", 1440], ["dark", 1440], ["light", 390]].map(async ([theme, width]) => {
    const where = `${theme} ${width}`
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    page.setDefaultTimeout(6000)
    await page.goto(url)
    const panel = page.locator(`[data-theme=${theme}]`)
    const state = (name) => panel.locator(`[data-state="${name}"]`)
    // The text a screen reader reads along with the field
    const said = (field) => field.evaluate((el) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim())
    const focused = (field) => field.evaluate((el) => el === document.activeElement)

    // Label, hint and error are linked to the field
    const empty = state("Empty, with hint").getByRole("textbox", { name: "Project name" })
    await state("Empty, with hint").getByText("Project name").click()
    expect(await focused(empty), `${where}: pressing the label did not focus the field`)
    expect((await said(empty)) === "The whole team sees this name.", `${where}: the hint is not linked to the field`)
    const bad = state("Error").getByRole("textbox", { name: "Email" })
    expect((await bad.getAttribute("aria-invalid")) === "true", `${where}: the field with an error is not marked invalid`)
    expect((await said(bad)).startsWith("The email is missing"), `${where}: the error is not linked to the field`)
    expect(await state("Disabled").getByRole("textbox").isDisabled(), `${where}: the disabled field still accepts typing`)
    await state("Text before and after").getByText("Up to").click()
    expect(await focused(state("Text before and after").getByRole("textbox")), `${where}: pressing the leading text did not focus the field`)

    // The multiline field grows by itself
    const note = state("Multiline, optional").getByRole("textbox")
    const low = (await note.boundingBox()).height
    await note.fill("line\n".repeat(6))
    expect((await note.boundingBox()).height > low, `${where}: the multiline field did not grow with the text`)

    // Submitting with errors: focus goes to the first bad field, fields do not move
    const live = panel.locator('[data-state$="live"]')
    const name = live.getByRole("textbox", { name: "Project name" })
    const path = live.getByRole("textbox", { name: "Address" })
    await name.scrollIntoViewIfNeeded()
    const place = () => Promise.all([name, path].map(async (f) => (await f.boundingBox()).y))
    const before = await place()
    // Record the second field's position every frame while the hint turns into an error
    await path.evaluate((el) => {
      const seen = (window.seen = [])
      const from = performance.now()
      const tick = () => { seen.push(el.getBoundingClientRect().y); if (performance.now() - from < 400) requestAnimationFrame(tick) }
      tick()
    })
    await live.getByRole("button", { name: "Create project" }).click()
    await page.waitForTimeout(450)
    const drift = await page.evaluate(() => Math.max(...window.seen) - Math.min(...window.seen))
    if (width > 390) expect(drift < 1.5, `${where}: the field jumps ${drift.toFixed(1)}px when the hint turns into an error`)
    await page.screenshot({ path: file(`submit-${theme}-${width}`) })
    expect(await focused(name), `${where}: a failed submit did not focus the first field with an error`)
    expect((await said(name)).startsWith("Enter a name"), `${where}: the new error is not linked to the field`)
    const after = await place()
    if (width > 390) expect(before.every((y, i) => Math.abs(y - after[i]) < 1), `${where}: showing the errors moved the fields`)
    // Accented letters, as typed through an input method
    await page.keyboard.type("Été")
    expect((await name.getAttribute("aria-invalid")) !== "true", `${where}: the error stays after editing`)
    await path.fill("summer-2027")
    await page.keyboard.press("Enter")
    expect((await live.getByRole("status").textContent()) === "Project created.", `${where}: Enter did not submit`)

    // Inside a dialog
    await live.getByRole("button", { name: "Rename project" }).click()
    const dialog = panel.getByRole("dialog")
    await dialog.waitFor()
    await page.waitForTimeout(250)
    const rename = dialog.getByRole("textbox", { name: "New name" })
    expect(await focused(rename), `${where}: opening the dialog did not focus the field`)
    await page.screenshot({ path: file(`dialog-${theme}-${width}`) })
    await page.keyboard.press("Enter")
    expect(await dialog.waitFor({ state: "detached", timeout: 2500 }).then(() => true, () => false), `${where}: Enter in the dialog did not save`)
    await page.close()
  }))
  return wrong
}
