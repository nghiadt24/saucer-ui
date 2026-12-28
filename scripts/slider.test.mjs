// Slider: keys, clicking the track, dragging with the mouse, spoken text, the locked one.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 390].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const few = state("Few steps").getByRole("slider", { name: "Images" })
      await few.waitFor(); await few.focus()
      await few.press("ArrowRight")
      ok((await few.getAttribute("aria-valuetext")) === "4 images" && (await state("Few steps").getByText("4 images").count()) === 1, "arrow keys do not change the value")
      await few.press("ArrowRight"); ok((await few.inputValue()) === "4", "goes past the maximum")
      await few.press("Home"); ok((await few.inputValue()) === "1", "Home does not go to the start")

      const live = state("live")
      const many = live.getByRole("slider", { name: "Number of users" })
      const track = await many.evaluate((e) => { const r = e.closest(".touch-none").getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width } })
      await page.mouse.click(track.x + track.w / 2, track.y); await wait(400)
      const mid = Number(await many.inputValue())
      ok(mid > 20 && mid < 30, `clicking the middle of the track gives ${mid}`)
      await page.mouse.move(track.x + track.w / 2, track.y); await page.mouse.down()
      await page.mouse.move(track.x + track.w + 40, track.y, { steps: 6 }); await page.mouse.up()
      ok((await many.inputValue()) === "50", "dragging all the way does not reach the maximum")
      await live.getByText("50 people").waitFor()
      ok(await state("Locked").getByRole("slider").isDisabled(), "the locked one can still change")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
