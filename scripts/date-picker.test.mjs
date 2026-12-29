// Date picker: keys, months, ranges in either order, limits, shortcuts, clear, form fields, time zones.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  // 1 am in Auckland is still the day before in UTC, and 11 pm in Los Angeles is already the day after.
  await Promise.all([[1440, "Pacific/Auckland", "2026-12-28T12:00:00Z"], [390, "America/Los_Angeles", "2026-12-30T07:00:00Z"]].map(async ([width, timezoneId, now]) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, timezoneId })
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.clock.setFixedTime(new Date(now))
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const live = state("live"), out = live.locator("output"), box = page.getByRole("dialog")
      const [one, two] = [live.getByRole("button", { name: /^Due date/ }), live.getByRole("button", { name: /^Report dates/ })]
      const at = () => page.evaluate(() => document.activeElement?.dataset?.day)
      const press = async (key) => { await page.keyboard.press(key); await wait(60) }
      const opened = async (button) => { await button.click(); await box.waitFor(); await wait(450) }
      const closed = async () => { await wait(350); return (await box.count()) === 0 }

      await opened(one)
      ok((await at()) === "2026-12-29", `focus starts on ${await at()}, not on today`)
      const size = await box.boundingBox()
      ok(size.x >= 0 && size.x + size.width <= width, "the calendar runs off the screen")
      for (const [key, day] of [["ArrowDown", "2027-01-05"], ["ArrowLeft", "2027-01-04"], ["Home", "2027-01-03"], ["End", "2027-01-09"], ["PageUp", "2026-12-09"], ["Shift+PageDown", "2027-12-09"]]) { await press(key); ok((await at()) === day, `${key} goes to ${await at()}, not ${day}`) }
      await press("Enter")
      ok(await closed(), "picking a day does not close it")
      ok((await one.innerText()) === "Dec 9, 2027" && (await out.innerText()).startsWith("2027-12-09,"), "the picked day is wrong")
      ok(await one.evaluate((e) => e === document.activeElement), "focus does not return to the button")

      await opened(one)
      const tall = (await box.boundingBox()).height
      await box.getByRole("button", { name: "December 2027" }).click(); await wait(350)
      ok(Math.abs((await box.boundingBox()).height - tall) < 1, "the frame changes height between days and months")
      await box.getByRole("button", { name: "Next year" }).click(); await box.getByRole("button", { name: "February 2028" }).click(); await wait(100)
      ok((await at()) === "2028-02-01", `picking a month lands on ${await at()}`)
      await press("Escape"); ok(await closed(), "Esc does not close it")
      ok((await out.innerText()).startsWith("2027-12-09,"), "Esc changes the day")
      await opened(one); await box.getByRole("button", { name: "Tomorrow" }).click(); await closed()
      ok((await out.innerText()).startsWith("2026-12-30,"), "Tomorrow is wrong")
      await opened(one); await box.getByRole("button", { name: "Clear" }).click(); await closed()
      ok((await out.innerText()).startsWith("none,"), "Clear does not clear")

      await opened(two)
      await box.locator('[data-day="2026-12-24"]').click(); ok((await box.count()) === 1, "the first press of a range closes it")
      await press("Escape"); await closed(); ok((await out.innerText()).endsWith("2026-12-10/2026-12-20"), "half a range replaces the old one")
      await opened(two)
      await box.locator('[data-day="2026-12-24"]').click(); await box.locator('[data-day="2026-12-03"]').click(); await closed()
      ok((await out.innerText()).endsWith("2026-12-03/2026-12-24"), "a range pressed backwards is wrong")
      ok((await two.innerText()) === "Dec 3 to Dec 24, 2026", `the range reads ${await two.innerText()}`)
      await opened(two); await box.getByRole("button", { name: "Last 7 days" }).click(); await closed()
      ok((await out.innerText()).endsWith("2026-12-23/2026-12-29"), "Last 7 days is wrong")

      await opened(state("Only some days").getByRole("button"))
      ok((await box.locator('[data-day="2027-01-03"]').isDisabled()) && (await box.locator('[data-day="2027-01-23"]').isDisabled()), "days outside the limits can be picked")
      ok((await box.getByRole("button", { name: "Previous month" }).isDisabled()) && (await box.getByRole("button", { name: "Next month" }).isDisabled()), "months outside the limits can be opened")
      ok((await box.getByRole("button", { name: "Clear" }).count()) === 0, "a required field can be cleared")
      await press("PageDown"); ok((await at()) === "2027-01-22", "keys go past the last day")
      await press("Escape"); await closed()
      const sent = state("In a form").locator("input[name=start]")
      await opened(state("In a form").getByRole("button")); await press("ArrowRight"); await press("Enter"); await closed()
      ok((await sent.inputValue()) === "2027-02-02", "the form gets the wrong day")
      ok(await state("Locked").getByRole("button").isDisabled(), "the locked one can be opened")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
