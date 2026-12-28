// Tests the chat in a real app screen (#chat-app), on desktop and at 390, then the states on the preview page.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const ok = (yes, what) => yes || bad.push(what)
  const guard = (name, body) => body().catch((e) => bad.push(`${name}: ${e.message.split("\n")[0]}`))
  const open = async (width, hash) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${width}: ${e.message}`))
    await page.goto(url.replace(/#.*/, hash), { timeout: 30000 })
    await page.locator("textarea").first().waitFor()
    await wait(900)
    return page
  }
  const parts = (page) => {
    const box = page.locator("textarea").first()
    const button = (name) => page.getByRole("button", { name, exact: true })
    return {
      box, button,
      latest: button("Go to latest"),
      gap: () => box.evaluate((n) => { const e = n.closest("form").parentElement.previousElementSibling; return Math.round(e.scrollHeight - e.scrollTop - e.clientHeight) }),
      ask: async (text) => { await box.fill(text); await box.press("Enter"); await button("Stop").waitFor() },
      done: () => button("Send").waitFor({ timeout: 15000 }),
    }
  }

  await Promise.all([
    ...[1440, 390].map((width) => guard(`${width}`, async () => {
      const page = await open(width, "#chat-app/full/light")
      const { box, button, latest, gap, ask, done } = parts(page)
      ok((await gap()) < 2, `${width}: does not open at the bottom`)

      await box.fill("still typing")
      await box.dispatchEvent("keydown", { key: "Enter", isComposing: true, bubbles: true })
      ok((await box.inputValue()) === "still typing", `${width}: the composing keyboard's Enter sent the text away`)

      // A result with photos makes the content much taller: it must still be at the bottom.
      await ask("pick photos")
      await box.fill("can keep typing")
      ok((await box.inputValue()) === "can keep typing", `${width}: cannot type while answering`)
      await done(); await wait(900)
      ok((await gap()) < 2 && !(await latest.isVisible()), `${width}: left the bottom after the answer with photos (${await gap()})`)

      // If the reader scrolls up while answering, the text being read stays put.
      await ask("make a schedule"); await wait(3400)
      const at = await box.boundingBox()
      await page.mouse.move(at.x + at.width / 2, at.y - 200); await page.mouse.wheel(0, -300); await wait(500)
      const top = () => box.evaluate((n) => n.closest("form").parentElement.previousElementSibling.scrollTop)
      const before = await top(); await wait(700)
      ok((await top()) === before, `${width}: pulled away while reading above`)
      ok(await latest.isVisible(), `${width}: no button to go to the latest`)
      await latest.click(); await wait(1200)
      ok((await gap()) < 48, `${width}: pressing it does not reach the bottom`)

      await done(); await wait(400)
      await ask("make a schedule"); await wait(3200); await button("Stop").click()
      await page.getByText("You stopped this answer.").waitFor()
      await button("Answer again").last().click(); await button("Stop").waitFor(); await done()
      ok(!(await page.getByText("You stopped this answer.").count()), `${width}: the old notice is still there after answering again`)

      const list = page.getByRole("navigation", { name: "Questions" })
      if (width === 390) await button("Questions").click()
      await list.getByRole("button").first().click(); await wait(1400)
      const head = page.getByRole("heading", { level: 3, name: /^Write an email inviting/ })
      const y = await head.evaluate((n) => n.getBoundingClientRect().top - n.closest("[class*=overscroll]").getBoundingClientRect().top)
      ok(y >= 0 && y < 60, `${width}: the table of contents jumps to the wrong place (${Math.round(y)})`)
      if (width === 390) ok(!(await list.count()), "390: the Sheet stays open after a pick")
      else {
        ok(/^Write an email/.test(await list.locator("[aria-current]").innerText()), "1440: the table of contents marks the wrong question")
        const [nav, text] = [await list.boundingBox(), await head.boundingBox()]
        ok(nav.x + nav.width <= text.x, "1440: the table of contents touches the text")
      }
      await page.close()
    })),
    // Just enough room for the table of contents: measure at widths near the threshold.
    guard("near the threshold", async () => {
      for (const width of [1180, 1240, 1300]) {
        const page = await open(width, "#chat-app/full/light")
        const nav = page.getByRole("navigation", { name: "Questions" })
        if (await nav.count()) {
          const [a, b] = [await nav.boundingBox(), await page.getByRole("heading", { level: 3 }).last().boundingBox()]
          ok(a.x + a.width <= b.x, `${width}: the table of contents touches the text`)
        }
        ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${width}: horizontal overflow`)
        await page.close()
      }
    }),
    guard("states", async () => {
      const page = await open(1440, url.match(/#.*/)[0])
      const state = (name) => page.locator(`[data-theme=light] [data-state="${name}"]`)
      const code = state("With code")
      await code.getByRole("button", { name: "Copy" }).first().click()
      await code.getByRole("button", { name: "Copied" }).waitFor()
      ok((await page.evaluate(() => navigator.clipboard.readText())).startsWith("export function slug"), "the code block copy button copies the wrong text")

      const talk = state("Mid conversation")
      await talk.getByRole("button", { name: "2 sources" }).click(); await wait(500)
      ok(await talk.getByRole("link", { name: /Meeting room price list/ }).isVisible(), "pressing sources shows no link")
      ok(await state("Cut off midway").getByText("The connection dropped").isVisible(), "cut off midway without a notice")
      ok(await state("Could not send").getByRole("button", { name: "Try again" }).isVisible(), "sending failed with no retry button")
      ok(!(await state("Could not send").getByRole("button", { name: "Answer again" }).count()), "a question failed to send, and an older answer offers to answer again")

      const live = page.locator("[data-theme=light] [data-state$='live']")
      await live.getByRole("button", { name: "Write an email for the year-end meeting" }).click()
      await live.getByRole("heading", { level: 3, name: "Write an email for the year-end meeting" }).waitFor()
      await live.getByText("Draft, 96 words").waitFor({ timeout: 12000 })
      await page.close()
    }),
  ])
  return bad
}
