// The dashboard screen: another period, quick changes, a block that fails and is tried again, everything failing, a new account, loading in place, few numbers.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const base = url.replace(/#.*/, "")
  // Each situation opens its own page, so run only once.
  if (!url.includes("/ai/light")) return bad
  const run = async (name, width, hash, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 }, locale: "en-US" })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const block = (label) => page.getByRole("region", { name: label, exact: true })
    const pick = async (label) => { await page.getByRole("button", { name: /^Period/ }).click(); await page.getByRole("button", { name: label }).click() }
    try {
      await page.goto(`${base}#dashboard-screen/${hash}/light`, { timeout: 30000 })
      await page.getByRole("heading", { level: 1 }).waitFor()
      await body({ page, ok, block, pick })
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
      ok((await page.locator("h1").locator("xpath=ancestor::div[contains(@class,'overflow-y-auto')]").evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0, "the screen scrolls sideways")
      if (width > 1000) ok(!(await page.evaluate(() => scrollY)), "the page around the screen scrolled")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n").slice(0, 3).join(" ")}`) }
    await page.close()
  }

  for (const width of [1440, 390, 320]) await run("another period", width, "ai", async ({ page, ok, block, pick }) => {
    const runs = block("Runs"), read = () => runs.innerText()
    await runs.getByRole("slider").waitFor(); const month = await read()
    const two = await runs.boundingBox(), cost = await block("Cost").boundingBox()
    ok(width === 320 ? cost.y > two.y : cost.y === two.y, "the numbers do not stand in pairs where there is room")
    for (const p of await page.locator("section p.tabular-nums").all()) ok(await p.evaluate((e) => e.scrollWidth <= e.clientWidth), `a number is cut off: ${await p.innerText()}`)
    await pick("Last 7 days"); ok(await page.locator("main [aria-busy=true]").count(), "nothing says that new numbers are coming")
    ok((await read()) === month, "the old numbers left before the new ones came")
    await wait(900); ok((await read()) !== month, "the numbers did not change"); ok(!(await page.locator("main [aria-busy=true]").count()), "still busy")
    // Going back quickly: the answer to the period in between must not win.
    await pick("Last 30 days"); await wait(100); await pick("Last 7 days"); await pick("Last 30 days"); await wait(1000)
    ok((await read()) === month, "a late answer replaced the newer one")
  })
  await run("the total is its parts", 1440, "ai", async ({ ok, block }) => {
    await block("Cost").getByRole("slider").waitFor()
    const total = (await block("Cost").innerText()).match(/\$[\d,]+/)[0], split = await block("Cost by model").innerText()
    ok(split.includes(`of ${total}`), `cost says ${total}, the split says ${split.split("\n")[1]}`)
    ok((await block("Cost").locator(".text-destructive").count()) === 1, "costs that rise are not bad news")
  })
  await run("some blocks fail", 1440, "some", async ({ page, ok, block }) => {
    await block("Runs").getByRole("slider").waitFor(); ok((await page.getByRole("alert").count()) === 2, "not two messages")
    const trend = block("Runs by kind"), top = block("Who spends most"), again = { name: "Try again" }
    const [a, b] = [await trend.boundingBox(), await block("Cost by model").boundingBox()]; ok(Math.abs(a.height - b.height) < 2, "the failed block is not as tall as its neighbour")
    await trend.getByRole("button", again).click(); await trend.getByRole("slider").waitFor(); ok((await page.getByRole("alert").count()) === 1, "the other block changed too")
    await top.getByRole("button", again).click(); await wait(900); ok(await top.getByRole("button", again).isEnabled(), "failing again locks the button")
    await top.getByRole("button", again).click(); await page.getByRole("table", { name: "Who spends most" }).waitFor()
  })
  await run("everything fails", 1440, "down", async ({ page, ok, block }) => {
    await page.getByText("The overview didn't load").waitFor(); ok((await page.getByRole("button", { name: "Try again" }).count()) === 1, "more than one way to try again")
    await page.getByRole("button", { name: "Try again" }).click(); await block("Runs").getByRole("slider").waitFor()
  })
  await run("a new account", 1440, "new", async ({ page, ok }) => {
    await page.getByRole("button", { name: "Create a key" }).waitFor(); ok(!(await page.getByRole("slider").count()) && !(await page.getByRole("button", { name: /^Period/ }).count()), "a new account sees numbers or a period")
  })
  await run("loading in place", 1440, "loading", async ({ page, ok, block }) => {
    const spots = async () => Promise.all(["Runs", "Runs by kind", "Cost by model"].map(async (n) => { const b = await block(n).boundingBox(); return [b.y, b.height] }))
    ok(!(await page.getByRole("slider").count()), "numbers show while loading"); const before = await spots()
    await block("Runs").getByRole("slider").waitFor(); await wait(300); const after = await spots()
    ok(before.every(([y], i) => Math.abs(y - after[i][0]) <= 4), `blocks jump: ${JSON.stringify([before, after])}`)
  })
  await run("only three numbers", 1440, "lean", async ({ page, ok, block }) => {
    await block("Doanh thu").getByRole("slider").waitFor()
    ok(!(await page.getByText(/Tăng|Giảm/).count()), "compares with nothing"); ok(!(await page.getByRole("button", { name: /Khoảng ngày/ }).count()), "a period that cannot change")
    ok(!(await page.getByText("Tỉ lệ").count()), "a share without a total"); ok((await page.getByRole("link", { name: /Cốc men lam/ }).count()) === 1, "a row with an address is not a link")
    ok((await block("Đơn trả lại").innerText()).includes("0"), "all zeros do not read 0")
  })
  return bad
}
