// Progress on the preview page: the spoken number matches the seen one, no number when unknown, all ticks when done.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  await Promise.all([[1440], [390], [390, "reduce"]].map(async ([width, reducedMotion]) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion })
    page.setDefaultTimeout(5000)
    const ok = (yes, what) => yes || bad.push(`${width}${reducedMotion ? " reduced motion" : ""}: ${what}`)
    try {
      await page.goto(url)
      const state = (name) => page.locator(`[data-theme=light] [data-state$="${name}"]`)
      const live = state("live")
      const bar = live.getByRole("progressbar")
      await bar.waitFor()
      const tall = () => bar.evaluate((e) => [...e.querySelectorAll("span > span > span")].filter((t) => getComputedStyle(t).scale === "none" || getComputedStyle(t).scale === "1").length)
      ok((await bar.getAttribute("aria-valuenow")) === "29", "the spoken number is wrong")
      for (let i = 0; i < 4; i++) await live.getByRole("button", { name: "Finish a task" }).click()
      await wait(700)
      ok((await bar.getAttribute("aria-valuenow")) === "86" && (await tall()) === 24, `six of seven tasks but ${await tall()} ticks are lit`)
      await live.getByRole("button", { name: "Finish a task" }).click()
      await wait(700)
      ok((await bar.getAttribute("aria-valuenow")) === "100" && (await tall()) === 28, "all done but not every tick is lit")

      const unknown = state("Time left unknown").getByRole("progressbar")
      ok((await unknown.getAttribute("aria-valuenow")) === null && !(await unknown.innerText()).includes("%"), "unknown, yet there is a number")
      const runs = await unknown.evaluate((e) => e.getAnimations({ subtree: true }).length)
      ok(reducedMotion ? runs === 0 : runs === 28, `the wave has ${runs} moving ticks`)
      ok(await state("Just the bar").getByRole("progressbar", { name: "Read so far" }).isVisible(), "the bar only version has no name")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }))
  return bad
}
