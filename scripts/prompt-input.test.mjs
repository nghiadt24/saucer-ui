/** Required behaviour of the prompt input. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(url)
  const live = page.locator("[data-theme=light] [data-state]").first()
  const box = live.getByRole("textbox")
  const send = live.getByRole("button", { name: "Send" })
  const stop = live.getByRole("button", { name: "Stop" })

  await box.waitFor()
  expect(await send.isDisabled(), "can send while empty")
  await box.fill("   ")
  expect(await send.isDisabled(), "can send with only spaces")

  // Accented words, so typing goes the way it does with an input method
  await box.fill("Đà Nẵng")
  await box.press("Shift+Enter")
  await box.pressSequentially("crème brûlée")
  expect((await box.inputValue()) === "Đà Nẵng\ncrème brûlée", "Shift+Enter did not add a new line")
  expect(await box.evaluate((el) => el === document.activeElement), "focus was lost when the layout changed")

  await box.evaluate((el) => el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })))
  expect((await stop.count()) === 0, "Enter from an input method sent the prompt")

  await live.locator("input[type=file]").setInputFiles([{ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("a") }])
  const remove = live.getByRole("button", { name: "Remove notes.txt" })
  await remove.waitFor({ timeout: 1000 }).catch(() => wrong.push("the added file does not show"))
  await remove.click()
  expect((await remove.count()) === 0, "cannot remove a file")
  await page.waitForTimeout(400)
  expect((await live.locator("li").count()) === 0, "the chip is still in the page after removing the file")

  // Remove the middle chip: it folds away, the next one slides over, then it leaves the page
  await live.locator("input[type=file]").setInputFiles(["a.txt", "b.txt", "c.txt"].map((name) => ({ name, mimeType: "text/plain", buffer: Buffer.from("a") })))
  await page.waitForTimeout(400)
  const slide = await live.evaluate(async (el) => {
    const last = [...el.querySelectorAll("li")].at(-1)
    el.querySelector('[aria-label="Remove b.txt"]').click()
    const seen = new Set()
    const from = performance.now()
    // Wait until the chip is gone, which takes longer on a busy machine. Over 1.5 seconds is a real failure.
    while (el.querySelectorAll("li").length > 2 && performance.now() - from < 1500) { seen.add(Math.round(last.getBoundingClientRect().x)); await new Promise(requestAnimationFrame) }
    return { steps: seen.size, left: el.querySelectorAll("li").length }
  })
  expect(slide.steps > 3 && slide.left === 2, `removing the middle chip: ${slide.steps} positions, ${slide.left} chips left`)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await live.getByRole("button", { name: "Remove a.txt" }).click()
  await page.waitForTimeout(50)
  expect((await live.locator("li").count()) === 1, "with reduced motion the chip was not removed at once")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await live.getByRole("button", { name: "Remove c.txt" }).click()

  await box.fill(Array(40).fill("line").join("\n"))
  const size = await box.evaluate((el) => ({ h: el.clientHeight, scroll: el.scrollHeight > el.clientHeight }))
  expect(size.h <= 340 && size.scroll, `very long text does not scroll (${size.h}px tall)`)

  await box.fill("send it")
  const model = live.getByRole("combobox", { name: "Model" })
  await model.focus()
  await page.keyboard.press("Enter")
  await page.waitForTimeout(250)
  await page.screenshot({ path: ".shots/prompt-input-menu-open.png" })
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await page.waitForTimeout(250)
  expect((await model.textContent()).includes("Deep reasoning"), "cannot change the model with the keyboard")
  expect((await stop.count()) === 0 && (await box.inputValue()) === "send it", "choosing a model sent the prompt")
  const spot = await send.boundingBox()
  await box.press("Enter")
  await stop.waitFor({ timeout: 2000 }).catch(() => wrong.push("Enter did not send"))
  await page.waitForTimeout(600)
  const now = await stop.boundingBox()
  expect(now && now.x === spot.x && now.y - spot.y < 1 && (await send.count()) === 0, "the Stop button is not where the Send button was")
  if (await stop.count()) await stop.click()
  await send.waitFor({ timeout: 1000 }).catch(() => wrong.push("pressing Stop did not bring Send back"))

  // Tooltips of the three buttons. Send and Stop share a spot, so test the swap right under the pointer.
  const note = () => page.evaluate(() => {
    const el = [...document.querySelectorAll("[data-side][data-open] [data-current]")].at(-1)
    return el ? { text: el.innerText.replace(/\s+/g, " ").trim(), top: el.getBoundingClientRect().top } : { text: "" }
  })
  // A real person does not reach a button the instant it unlocks, so wait a beat.
  const settle = () => page.waitForTimeout(120)
  await page.mouse.move(5, 5)
  await settle()
  await live.getByRole("button", { name: "Attach files" }).hover()
  await page.waitForTimeout(800)
  expect((await note()).text === "Attach files", "the attach button has no tooltip")
  await box.fill("one")
  await settle()
  await box.press("Enter")
  await page.waitForTimeout(400)
  expect((await note()).text === "", "the button is locked but its tooltip stays")
  await stop.click()
  await send.waitFor()
  await page.mouse.move(5, 5)
  await box.fill("once more")
  await settle()
  await send.hover()
  await page.waitForTimeout(800)
  const tip = await note()
  expect(tip.text === "Send Enter", "the Send button has no tooltip with the Enter key")
  expect(tip.top >= (await box.boundingBox()).y + (await box.boundingBox()).height, "the tooltip covers the text being typed")
  await page.screenshot({ path: ".shots/prompt-input-tooltip.png" })
  await box.press("Enter")
  await page.waitForTimeout(700)
  expect((await note()).text === "Stop", "sending with Enter while hovering Send did not turn the tooltip into Stop")
  await stop.click()
  await page.waitForTimeout(700)
  expect((await note()).text === "", "the tooltip popped up again right after pressing Stop")
  await page.close()
  return wrong
}
