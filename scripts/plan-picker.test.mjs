// Plan picker: one request, waiting, failing in place, a locked plan, paying the other way, words on the buttons, and nothing that jumps.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([1440, 390, 320].map(async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 1000 } })
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const spots = (at) => at.locator("h3, button, label, [role=radio], li li").evaluateAll((all) => all.flatMap((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round) }))
      const moved = (a, b) => (a.length === b.length ? Math.max(...a.map((v, i) => Math.abs(v - b[i]))) : Infinity)
      const pick = (at, name) => at.getByRole("radio", { name }).click()

      const first = state("Nobody signed in"); await first.getByRole("button", { name: "Choose Pro" }).waitFor()
      const before = await spots(first)
      await pick(first, /Yearly/); await wait(600)
      ok(await first.getByText("$192 paid once a year").last().isVisible(), "the yearly price is not there")
      ok(moved(before, await spots(first)) <= 1, `changing how to pay moves things by ${moved(before, await spots(first))}px`)
      await page.keyboard.press("ArrowLeft"); await first.getByText("$20").waitFor()
      ok((await first.getByText("$0").count()) === 0, "the free plan shows a zero")

      const live = state("live"), images = live.getByRole("region", { name: "Plans" }), said = live.locator("output")
      ok(await images.getByRole("button", { name: "Your plan" }).isDisabled(), "the plan people have can be chosen")
      await pick(images, /Yearly/)
      await images.getByRole("button", { name: "Upgrade to Pro" }).dblclick(); ok(await images.getByRole("button", { name: "Upgrade to Studio" }).isDisabled(), "another plan can be chosen while waiting")
      await images.getByRole("button", { name: "Move to Starter" }).waitFor(); ok((await said.innerText()) === "Asked for: pro by the year", `a double press said: ${await said.innerText()}`)
      ok((await images.getByText("For daily work").count()) === 0, "still suggests the plan people have")
      const shop = live.getByRole("region", { name: "Các gói" }); ok((await shop.getByRole("button").allInnerTexts()).join() === "Gói của bạn,Lên Cửa hàng,Lên Chuỗi,Hẹn tư vấn", `the buttons say ${await shop.getByRole("button").allInnerTexts()}`)

      const pro = state("changing fails"), up = pro.getByRole("button", { name: "Upgrade to Studio" })
      await pick(pro, /Yearly/); ok(await pro.getByRole("button", { name: "Pay yearly" }).isEnabled(), "people cannot move their own plan to yearly")
      await pick(pro, "Monthly"); await wait(600)
      const calm = await up.evaluate((e) => e.getBoundingClientRect().y + scrollY)
      await up.click(); await pro.getByText("That didn't work").waitFor(); await wait(500)
      ok(Math.abs((await up.evaluate((e) => e.getBoundingClientRect().y + scrollY)) - calm) <= 1, "the button moves when it fails")
      ok(await up.isEnabled(), "no second try after a failure")
      ok((await state("one way to pay").getByRole("radio").count()) === 0, "a switch with nothing to switch")

      if (width === 1440) {
        const tops = await first.getByRole("button").evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().y)))
        ok(new Set(tops).size === 1, `the buttons are not in one line: ${tops}`)
      }
      ok((await page.evaluate(() => [...document.querySelectorAll("main li, main button, main label")].filter((e) => e.scrollWidth > e.clientWidth + 1).length)) === 0, "text is cut")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
    await page.close()
  }))
  return bad
}
