// Sheet: opens from three edges, closes with Esc, outside click and swipe, and keeps focus.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const ok = (yes, what) => yes || bad.push(what)
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } })
    page.setDefaultTimeout(4000)
    try {
      await page.goto(url)
      const panel = page.locator("[data-theme=light]")
      const sheet = page.getByRole("dialog")
      const open = async (name) => { await panel.getByRole("button", { name, exact: true }).click(); await sheet.waitFor(); await wait(700); return sheet.boundingBox() }
      const gone = async (what) => { await wait(600); ok(!(await sheet.count()), `${w}: ${what}`) }
      // Grabbing near the left edge leaves room to drag past half the sheet. Short of half it only closes on a fast swipe, which a busy machine misses.
      const drag = async (box, dx, dy, x = box.x + box.width / 2) => {
        const y = box.y + 30
        await page.mouse.move(x, y); await page.mouse.down()
        for (let i = 1; i <= 8; i++) { await page.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8); await wait(16) }
        await page.mouse.up()
      }

      let box = await open("Edit contact")
      ok(Math.abs(box.x + box.width - (w - 8)) < 2 && box.x >= 0, `${w}: not against the right edge`)
      for (let i = 0; i < 6; i++) { await page.keyboard.press("Tab"); ok(await sheet.evaluate((n) => n.contains(document.activeElement)), `${w}: Tab escapes the sheet`) }
      await page.keyboard.press("Escape"); await gone("Esc does not close")
      ok((await page.evaluate(() => document.activeElement?.textContent)) === "Edit contact", `${w}: focus does not return to the opening button`)

      box = await open("Edit contact")
      await drag(box, 30, 0); await wait(500)
      ok((await sheet.count()) === 1, `${w}: a small drag closed it`)
      await drag(box, box.width * 0.8, 0, box.x + 40); await gone("swiping right does not close")

      box = await open("Track order")
      ok(Math.abs(box.y + box.height - (h - 8)) < 2 && box.y > 60, `${w}: the bottom sheet is not against the bottom or is too tall`)
      const last = sheet.getByText("Delivery driver"); await last.scrollIntoViewIfNeeded()
      ok(await last.isVisible(), `${w}: cannot scroll to the end`)
      await page.mouse.click(w / 2, 20); await gone("clicking outside does not close")

      // Large photo: scrolling past shows a small one beside the name, reopening starts over.
      await page.setViewportSize({ width: w, height: 480 })
      const small = () => sheet.locator("img").first().evaluate((n) => +getComputedStyle(n).opacity)
      const pick = async () => { await panel.getByRole("button", { name: /Multicolor ceramic/ }).first().click(); await sheet.waitFor(); await wait(700) }
      await pick()
      ok((await small()) === 0, `${w}: the small photo shows before scrolling`)
      await sheet.getByText("Portland").scrollIntoViewIfNeeded(); await wait(600)
      ok((await small()) === 1, `${w}: the small photo does not show after scrolling past`)
      await page.keyboard.press("Escape"); await gone("Esc does not close the one with a photo")
      await pick()
      ok((await small()) === 0, `${w}: reopening does not reset the photo`)
      await page.keyboard.press("Escape"); await gone("Esc does not close the second time")
      await page.setViewportSize({ width: w, height: h })

      box = await open("Open notes")
      ok(Math.abs(box.x - 8) < 2, `${w}: not against the left edge`)
      await page.getByRole("button", { name: "Close" }).click(); await gone("the close button does not work")
    } catch (e) { bad.push(`${w}: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
    await page.close()
  }
  return bad
}
