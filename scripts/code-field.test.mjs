// Code field: typing, pasting, deleting, an error that starts over, waiting, the locked one.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 320].map(async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] }), page = await context.newPage()
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const boxes = (at) => at.locator("[data-box]").allInnerTexts().then((all) => all.map((t) => t.trim()).join(""))
      const empty = state("Empty"), code = empty.getByLabel("6-digit code")
      await code.waitFor(); ok((await code.getAttribute("autocomplete")) === "one-time-code" && (await code.getAttribute("inputmode")) === "numeric", "autofill or the number keyboard is off")
      // Pressing the last box still starts at the first.
      await empty.locator("[data-box]").last().click({ force: true }); await page.keyboard.type("1a2"); ok((await boxes(empty)) === "12", `typed 1a2, shows ${await boxes(empty)}`)
      await page.keyboard.press("ArrowLeft"); await page.keyboard.type("3"); ok((await boxes(empty)) === "123", "a digit went into the middle")
      await page.keyboard.press("Backspace"); ok((await boxes(empty)) === "12", "Backspace does not delete the last digit")
      await page.evaluate(() => navigator.clipboard.writeText("Code: 98-76 543")); await page.keyboard.press("ControlOrMeta+a"); await page.keyboard.press("ControlOrMeta+v"); ok((await boxes(empty)) === "987654", `pasted, shows ${await boxes(empty)}`)

      const live = state("live"), pin = live.getByLabel("Locker PIN")
      await pin.click(); const high = (await live.boundingBox()).height
      await page.keyboard.type("9999"); await page.keyboard.type("5"); ok((await boxes(live)) === "9999", "changes while it is being checked")
      await live.getByText("doesn't open").waitFor(); await wait(400); ok((await pin.getAttribute("aria-invalid")) === "true", "the error is not announced"); ok(Math.abs((await live.boundingBox()).height - high) <= 4, "the field changes height with an error")
      await page.keyboard.type("1"); ok((await boxes(live)) === "1", `after an error the next digit does not start over: ${await boxes(live)}`)
      await page.keyboard.type("234"); await live.getByText("Open.").waitFor()
      ok(await state("Locked").getByLabel("PIN").isDisabled(), "the locked one can still change")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
    await context.close()
  }))
  return bad
}
