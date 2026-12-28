// Test the image maker screen: two runs in parallel, stop midway, a failed image, a refused description, delete the image being viewed.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const base = url.replace(/#.*/, "")
  if (!url.includes("/full/light")) return bad
  const run = async (name, width, hash, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 } })
    page.setDefaultTimeout(9000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const box = page.locator("textarea:visible").first()
    const t = {
      page, ok, box,
      say: (text) => page.getByText(text).locator("visible=true").first().waitFor(),
      ask: async (text) => { await box.fill(text); await box.press("Enter") },
      // With a page raised on top, count only the visible image tiles.
      seen: (sel) => page.locator(sel).locator("visible=true"),
    }
    try {
      await page.goto(`${base}#image-screen/${hash}/light`, { timeout: 30000 })
      await box.waitFor(); await wait(500)
      await body(t)
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n").slice(0, 3).join(" ")}`) }
    await page.close()
  }
  const both = (name, body) => Promise.all([1440, 390].map((w) => run(name, w, "full", body)))
  await both("create, change options, stop", async ({ page, ok, box, ask, seen }) => {
    if (await page.getByRole("button", { name: /^Options/ }).locator("visible=true").count()) await page.getByRole("button", { name: /^Options/ }).locator("visible=true").click()
    await page.getByRole("radio", { name: "Wide" }).click()
    const count = page.getByRole("slider", { name: "Images" }); await count.focus(); await count.press("ArrowLeft"); await count.press("ArrowLeft")
    ok((await count.getAttribute("aria-valuetext")) === "2 images", "arrow keys did not change the image count")
    await page.keyboard.press("Escape"); await wait(300)
    const before = await page.locator("[data-picture]").count()
    const spot = await box.boundingBox()
    ok(spot.y > 860 * 0.6 && (page.viewportSize().width < 860 || spot.x + spot.width < 370), "the prompt box is not at the bottom of the left column")
    ok(await page.getByRole("combobox", { name: "Model" }).locator("visible=true").count(), "the prompt box has no model picker")
    // Pressing Enter twice in a row creates only one run.
    await box.fill("The sea just before dark"); await box.press("Enter"); await box.press("Enter")
    await page.getByText("0 of 2 ready").locator("visible=true").first().waitFor()
    ok(await page.evaluate(() => document.activeElement?.tagName === "TEXTAREA"), "the prompt box lost focus after creating")
    ok((await box.inputValue()) === "The sea just before dark", "the description was lost after sending")
    ok((await page.getByText("0 of 2 ready").locator("visible=true").count()) === 1, "one send made two runs")
    // The second run goes in parallel and is stopped at once: no image is done, so the whole run goes away.
    await wait(500); await ask("Meadow after the rain"); await wait(900)
    await page.getByRole("button", { name: "Stop", exact: true }).locator("visible=true").first().click(); await wait(500)
    ok(!(await page.getByText("Meadow after the rain", { exact: true }).locator("visible=true").and(page.locator("h1,h2,h3,button")).count()), "stopped before any image but the run is still there")
    await wait(3500)
    ok(before >= 0 && !(await page.getByText(/^\d of 2 ready$/).locator("visible=true").count()), "the first run did not finish")
  })
  await both("view, download, follow up, delete", async ({ page, ok, box, say, seen }) => {
    await seen("[data-picture='sea-1']").click(); await wait(500)
    await say("2 of 4")
    await page.getByRole("button", { name: "Next image" }).click(); await say("3 of 4")
    await page.getByRole("button", { name: "Next image" }).press("ArrowLeft"); await say("2 of 4"); await wait(400)
    const view = page.getByRole("dialog")
    await view.getByRole("button", { name: "Download" }).click(); await say("Image downloaded")
    await view.getByRole("button", { name: /^Actions for \d of 4/ }).click()
    await page.getByRole("menuitem", { name: "Delete image" }).click(); await page.getByRole("menuitem", { name: "Delete image", exact: true }).last().click()
    await page.getByRole("status").getByText("Image deleted").first().waitFor(); await say("2 of 3"); await wait(400)
    await view.getByRole("button", { name: /^Actions for \d of 3/ }).click()
    await page.getByRole("menuitem", { name: "Use as a start" }).click(); await wait(700)
    ok((await box.inputValue()).startsWith("The sea seen from a cliff"), "following up left the description out of the prompt box")
    ok(await page.evaluate(() => document.activeElement?.tagName === "TEXTAREA"), "following up did not focus the prompt box")
    await say("Starting image")
  })
  await run("delete a whole run, failed load", 1440, "full", async ({ page, ok }) => {
    await page.getByRole("button", { name: "Actions for The sea seen from a cliff, clear sky, early sun" }).click()
    await page.getByRole("menuitem", { name: "Delete all" }).click(); await page.getByRole("menuitem", { name: "Delete all", exact: true }).last().click()
    await page.getByRole("status").getByText("Images deleted").first().waitFor({ state: "attached" }); await wait(500)
    ok(!(await page.locator("[data-picture^='sea-']").count()), "deleted the run but its images are still there")
  })
  await run("description refused", 1440, "full", async ({ page, ok, ask, say }) => {
    await ask("Portrait of a celebrity"); await say("This description isn't allowed")
    ok(!(await page.getByRole("button", { name: "Try again" }).count()), "refused but still offers a retry")
  })
  await Promise.all([
    run("offline", 1440, "offline", async ({ page, ok, box, ask, say, seen }) => {
      await ask("The sea just before dark"); await page.getByRole("alert").waitFor()
      ok((await box.inputValue()) === "The sea just before dark", "a failed send lost the description")
      ok(!(await page.locator("[data-picture]").count()), "a failed send still made a run")
      await page.getByRole("alert").getByRole("button", { name: "Try again" }).click()
      await seen("[data-picture]").nth(1).waitFor(); await say("This one didn't come out"); await page.getByRole("button", { name: "Try again" }).first().click()
      await page.getByRole("button", { name: /^Open image 2, The sea just before dark/ }).waitFor()
      const first = page.getByRole("button", { name: /^Open image 1, The sea just before dark/ }); await first.click()
      await page.getByRole("dialog").getByRole("button", { name: "Download" }).click()
      await say("The image wasn't downloaded"); await page.getByRole("dialog").getByRole("alert").getByRole("button", { name: "Try again" }).click(); await say("Image downloaded")
    }),
    run("out of quota", 1440, "no-quota", async ({ page, ok, box }) => {
      ok(await box.isDisabled(), "can still type with no quota")
      await page.locator("[data-picture='sea-0']").click(); await wait(400)
      ok(await page.getByRole("button", { name: "Download" }).isEnabled(), "cannot download old images with no quota")
    }),
  ])
  return bad
}
