// Chart: the big number follows the pointer, the keys and the chosen name, touch keeps the number up, holes, zero line, joined parts, speed.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 390].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 1600 }, hasTouch: width === 390 })
    page.setDefaultTimeout(6000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const live = state("live"), runs = live.getByRole("region", { name: "Runs" }), plot = runs.getByRole("slider")
      const big = (block) => block.locator("header p > span").first().innerText()
      await plot.waitFor(); await wait(1000)
      const whole = await big(runs)
      const names = runs.getByRole("group").getByRole("button")
      ok(whole === "99,441", `the total is ${whole}`)

      await plot.scrollIntoViewIfNeeded()
      const box = await plot.boundingBox(), tall = (await runs.boundingBox()).height
      const at = [box.x + box.width * 0.55, box.y + 80]
      if (width === 390) await page.touchscreen.tap(...at); else await page.mouse.move(...at)
      await wait(200)
      const told = await plot.getAttribute("aria-valuetext"), read = await big(runs)
      ok(read !== whole && told.includes(`Chat ${read}`), `pointing reads ${read}, but a screen reader hears ${told}`)
      ok((await runs.boundingBox()).height === tall, "the block changes height while pointing")
      if (width === 1440) { await page.mouse.move(5, 5); await wait(100); ok((await big(runs)) === whole, "the total does not come back when the pointer leaves") }
      else ok((await big(runs)) === read, "lifting the finger takes the number away")

      await plot.focus(); await page.keyboard.press("Home")
      ok((await plot.getAttribute("aria-valuetext")).startsWith("Dec 1:"), "Home does not read the first point")
      await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowRight")
      ok((await plot.getAttribute("aria-valuetext")).startsWith("Dec 2:"), "the arrow keys do not walk the points")
      await page.keyboard.press("Escape"); ok((await big(runs)) === whole, "Esc does not go back to the total")

      await names.nth(1).click(); await wait(100)
      ok((await big(runs)) === "52,710" && (await names.nth(1).getAttribute("aria-pressed")) === "true", "pressing a name does not follow that series")
      if (width === 1440) { await names.nth(2).hover(); await wait(100); ok((await big(runs)) === "25,049", "pointing at a name does not preview it"); await page.mouse.move(5, 5); await wait(100); ok((await big(runs)) === "52,710", "the preview stays") }
      await live.getByRole("button", { name: "Swap the numbers" }).click(); await wait(700)
      ok((await big(runs)) === "55,889", "new numbers do not arrive")

      ok(await page.locator("table.sr-only").evaluateAll((all) => all.every((t) => t.closest("section").contains(t.offsetParent))), "the hidden table is not held by its chart, so it can stretch the page")
      const visits = live.getByRole("region", { name: "Visits" }), still = (await visits.boundingBox()).height
      await live.getByRole("button", { name: "Load the visits" }).click(); await visits.getByRole("slider").waitFor(); await wait(200)
      ok(await visits.locator("svg").evaluate((e) => e.getBoundingClientRect().right <= e.closest("section").getBoundingClientRect().right), "a line that arrives after loading is wider than its card")
      ok(Math.abs((await visits.boundingBox()).height - still) < 2, "the card changes height once loaded")
      const cost = live.getByRole("region", { name: "Cost by model" })
      ok((await cost.getByRole("button").count()) === 5 && (await cost.getByRole("button", { name: "Other" }).count()) === 1, "small parts do not join into Other")
      await cost.getByRole("button", { name: "Sonnet" }).click(); ok((await big(cost)) === "$860", "pressing a part does not follow it")

      const holes = state("Holes, three months with no data")
      ok((await holes.locator("svg circle").count()) === 1, "a lone point between holes is not drawn")
      await holes.getByRole("slider").focus(); await page.keyboard.press("Home"); for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight")
      ok((await big(holes)) === "No data", "a hole does not say so")
      ok((await state("Empty").getByText("No numbers yet").count()) === 1, "the empty chart says nothing")
      const shape = await state("Waiting").getByRole("region").boundingBox(), real = await state("One point").getByRole("region").boundingBox()
      ok(Math.abs(shape.height - real.height) < 2, `waiting is ${shape.height} tall, the real one ${real.height}`)

      const slow = await state("4,000 points").getByRole("slider").evaluate(async (e) => {
        const r = e.getBoundingClientRect(), times = []
        for (let i = 0; i < 20; i++) { const t = performance.now(); e.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: r.left + 80 + i * 8, clientY: r.top + 40 })); await new Promise((d) => setTimeout(d)); times.push(performance.now() - t) }
        return times.sort((a, b) => a - b)[10]
      })
      ok(slow < 30, `pointing at 4,000 points takes ${Math.round(slow)} ms`)
      if (process.env.SAY) console.log(width, "4,000 points", slow.toFixed(1), "ms")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
