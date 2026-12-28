// Tests Banner on the preview page: closing collapses it fully, narrow spaces put the buttons below, the danger kind is announced at once.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const ok = (yes, what) => yes || bad.push(what)
  await Promise.all([1440, 390].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(5000)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const live = state("live")
      await live.waitFor(); await wait(700)
      const again = live.getByRole("button", { name: "Show again" })
      const y = async () => Math.round((await again.boundingBox()).y)
      const from = await y()
      await live.getByRole("button", { name: "Close" }).click(); await wait(600)
      ok((await y()) < from - 50 && !(await live.getByText("Photo storage is almost full").count()), `${width}: closing does not collapse it fully`)
      await again.click(); await wait(600)
      ok((await y()) === from, `${width}: shows again in the wrong place`)

      const card = state("Payment failed")
      ok(await card.getByRole("alert").isVisible(), `${width}: a failure is not an alert`)
      ok(!(await card.getByRole("button", { name: "Close" }).count()), `${width}: there is a close button without onClose`)
      const [text, button] = [await card.getByText("Your card").boundingBox(), await card.getByRole("button", { name: "Change card" }).boundingBox()]
      ok(width === 390 ? button.y > text.y + 40 : button.x > text.x + 200 && button.y < text.y + 40, `${width}: the button is in the wrong place`)
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
