/** Required behaviour of checkbox, radio and switch. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const file = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-${name}.png`

  await Promise.all([["light", 1440], ["dark", 1440], ["light", 390]].map(async ([theme, width]) => {
    const where = `${theme} ${width}`
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(6000)
    await page.goto(url)
    const panel = page.locator(`[data-theme=${theme}]`)
    const live = panel.locator('[data-state$="live"]')
    const on = (el) => el.getAttribute("aria-checked")
    const focused = (el) => el.evaluate((e) => e === document.activeElement)
    const said = (el) => el.evaluate((e) => (e.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim())

    // Submit with nothing chosen: focus goes to the radio group and errors are linked correctly
    const radios = live.getByRole("radiogroup", { name: "Who can see the project" })
    const agree = live.getByRole("checkbox", { name: "I have the right to use the uploaded files" })
    await live.getByRole("button", { name: "Create project" }).click()
    await page.waitForTimeout(250)
    await page.screenshot({ path: file(`submit-${theme}-${width}`) })
    expect(await radios.evaluate((e) => e.contains(document.activeElement)), `${where}: invalid submit did not move focus to the radio group`)
    expect((await said(radios)) === "Choose who can see the project.", `${where}: error is not linked to the radio group`)
    expect((await said(agree)).startsWith("Tick"), `${where}: error is not linked to the checkbox`)

    const colour = (el) => el.evaluate((e) => getComputedStyle(e).borderTopColor)
    const calm = await colour(agree)
    await agree.hover()
    await page.waitForTimeout(250)
    expect((await colour(agree)) === calm, `${where}: hovering removed the error border`)

    const grouped = panel.locator('[data-state="Error on the whole group"]').getByRole("checkbox", { name: "Original files" })
    expect((await grouped.getAttribute("aria-invalid")) === "true" && (await said(grouped)).startsWith("Choose at least"), `${where}: group error is not linked to each box`)

    // Radio: pressing the hint selects, arrow keys move, the hint is linked apart from the name
    const team = radios.getByRole("radio", { name: "Whole team", exact: true })
    await radios.getByText("12 people").click()
    expect((await on(team)) === "true", `${where}: pressing the hint did not select the radio`)
    expect((await said(team)).startsWith("12 people"), `${where}: hint is not linked to the radio`)
    expect((await radios.getAttribute("aria-invalid")) !== "true", `${where}: error remains after choosing`)
    await page.keyboard.press("ArrowDown")
    expect((await on(radios.getByRole("radio", { name: "Anyone with the link" }))) === "true", `${where}: arrow keys did not move the radio`)

    // Checkbox: the "All" box follows its items
    const mails = live.getByRole("group", { name: "Email me when" })
    const all = mails.getByRole("checkbox", { name: "All" })
    expect((await on(all)) === "mixed", `${where}: partly ticked but not reported as mixed`)
    await all.focus()
    await page.keyboard.press("Space")
    expect((await mails.locator('[role=checkbox][aria-checked="true"]').count()) === 4, `${where}: All did not tick everything`)
    await mails.getByText("Weekly summary").click()
    expect((await on(all)) === "mixed", `${where}: unticking one item did not turn All back to mixed`)

    // The switch slides, it does not jump
    const slide = live.getByRole("switch", { name: "Suggest while writing" })
    const steps = await slide.evaluate(async (el) => {
      const thumb = el.firstElementChild
      const seen = new Set()
      el.click()
      const from = performance.now()
      while (performance.now() - from < 400) { seen.add(Math.round(thumb.getBoundingClientRect().x * 4)); await new Promise(requestAnimationFrame) }
      return seen.size
    })
    expect(steps > 3, `${where}: switch knob jumps instead of sliding (${steps} positions)`)
    await page.emulateMedia({ reducedMotion: "reduce" })
    expect((await slide.evaluate((el) => getComputedStyle(el.firstElementChild).transitionProperty)) === "none", `${where}: reduced motion is on but the knob still slides`)
    await page.emulateMedia({ reducedMotion: "no-preference" })

    // Switch
    const sound = live.getByRole("switch", { name: "Sounds" })
    await live.getByText("Sounds").click()
    expect((await on(sound)) === "true", `${where}: pressing the name did not turn the switch on`)
    await page.keyboard.press("Space")
    expect(!(await focused(sound)) || (await on(sound)) === "false", `${where}: Space did not turn the switch off`)

    // Hit areas and disabled items
    for (const row of await live.locator("label").all()) expect((await row.boundingBox()).height >= 40, `${where}: hit area is shorter than 40`)
    const off = panel.locator('[data-state="Disabled"]').getByRole("switch").first()
    await panel.locator('[data-state="Disabled"]').getByText("Two-step verification").click({ force: true })
    expect((await on(off)) === "true", `${where}: disabled switch can still be changed`)

    await agree.click()
    await live.getByRole("button", { name: "Create project" }).click()
    expect((await live.getByRole("status").textContent()) === "Project created.", `${where}: could not submit with everything chosen`)

    // Inside a dialog
    await live.getByRole("button", { name: "Change viewers" }).click()
    await panel.getByRole("dialog").waitFor()
    await page.waitForTimeout(250)
    const team2 = panel.getByRole("dialog").getByRole("radio", { name: "Whole team", exact: true })
    expect(await focused(team2), `${where}: opening the dialog did not focus the selected radio`)
    await page.screenshot({ path: file(`dialog-${theme}-${width}`) })
    await page.close()
  }))
  return wrong
}
