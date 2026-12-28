/** Required behaviour of toasts. Returns a list of failures. */
export async function test(browser, url) {
  const wrong = []
  const key = url.split("#")[1].replace("/", "-")
  // One tab per case, run in parallel because each one has to wait out a timer.
  // Three cases at a time. More than that slows the machine and skews the timing.
  const queue = []
  const run = (...job) => queue.push(job)
  const work = async () => { for (let job; (job = queue.shift()); ) await one(...job) }
  const one = async (what, act, options = {}) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
    page.setDefaultTimeout(4000)
    await page.addInitScript(() => addEventListener("error", (e) => (window.failed = e.message)))
    const live = page.locator("[data-theme=light] [data-state]").first()
    const expect = (ok, m) => ok || wrong.push(`${what}: ${m}`)
    try {
      await page.goto(url, { timeout: 30000 })
      const press = (name) => live.getByRole("button", { name, exact: true }).click()
      await live.getByRole("button", { name: "Save" }).waitFor()
      await act({ inToast: (name) => live.locator("[data-toast]").getByRole("button", { name, includeHidden: true }), page, live, press, expect, toasts: live.locator("[data-toast]"), wait: (ms) => page.waitForTimeout(ms) })
      const failed = await page.evaluate(() => window.failed)
      expect(!failed, failed)
    } catch (e) {
      wrong.push(`${what}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }
  const shot = (page, live, name) => live.screenshot({ path: `.shots/${key}-${name}.png` })
  const inside = async (live, toasts, expect) => {
    const f = await live.locator(".contain-layout").boundingBox()
    for (const t of await toasts.all()) {
      const b = await t.boundingBox()
      if (b) expect(b.x >= f.x && b.y >= f.y && b.x + b.width <= f.x + f.width + 0.5 && b.y + b.height <= f.y + f.height + 0.5, "a toast runs outside the frame")
    }
  }

  ;[
    run("success", async ({ press, expect, toasts, wait }) => {
      await press("Save")
      await wait(2600)
      expect((await toasts.count()) === 1, "closed too early")
      await wait(2600)
      expect((await toasts.count()) === 0, "did not close by itself")
    }),
    run("hover", async ({ page, press, expect, toasts, wait }) => {
      await press("Save")
      await wait(400)
      await toasts.hover()
      await wait(5000)
      expect((await toasts.count()) === 1, "closed while hovered")
      await page.mouse.move(5, 5)
      await wait(4600)
      expect((await toasts.count()) === 0, "did not close after the pointer left")
    }),
    run("undo", async ({ live, inToast, press, expect, toasts, wait }) => {
      await press("Delete 3 files")
      await wait(600)
      expect((await live.getByText("meeting-notes.docx").count()) === 0, "the files are still there after deleting")
      // Listen for the browser's signal instead of counting frames, so a slow machine still measures right.
      await live.evaluate((el) => {
        window.grew = new Promise((done) => {
          el.querySelector("[data-slot=plate]").addEventListener("transitionend", (e) => e.propertyName === "height" && done(true))
          setTimeout(() => done(false), 3000)
        })
      })
      await inToast("Undo").click()
      expect(await live.evaluate(() => window.grew), "the background jumps when the content changes")
      const [plate, card] = await toasts.evaluate((t) => [t.querySelector("[data-slot=plate]").offsetHeight, t.offsetHeight])
      expect(plate === card, `the background is ${plate}px tall, the card ${card}px`)
      expect(await live.getByText("meeting-notes.docx").isVisible(), "undo did not bring the files back")
      expect((await toasts.count()) === 1 && (await toasts.textContent()).includes("3 files restored"), "no restored message")
      expect((await live.getByRole("button", { name: "Undo" }).count()) === 0, "the undo button is still there afterwards")
    }),
    run("error", async ({ live, inToast, press, expect, toasts, wait }) => {
      await press("Invite Ana")
      await wait(6000)
      expect((await toasts.count()) === 1, "an error closed by itself")
      await inToast("Try again").click()
      await wait(300)
      expect((await toasts.textContent()).includes("Invite sent"), "retry did not turn into a success message")
      await press("Invite Ana")
      await wait(400)
      await inToast(/^Close( notification)?$/).click()
      await wait(400)
      expect((await live.getByText("The invite was not sent").count()) === 0, "the close button did not close it")
    }),
    run("several toasts", async ({ page, live, press, expect, toasts, wait }) => {
      for (const name of ["Invite Ana", "Delete 3 files", "Save"]) { await press(name); await wait(250) }
      await wait(250)
      await shot(page, live, "stack")
      await inside(live, toasts, expect)
      await toasts.first().hover()
      await wait(400)
      await shot(page, live, "stack-hover")
      await inside(live, toasts, expect)
    }),
    run("keyboard", async ({ page, inToast, live, press, expect, toasts, wait }) => {
      await press("Delete 3 files")
      await wait(300)
      await page.keyboard.press("F6")
      expect(await live.evaluate((el) => !!document.activeElement.closest("[aria-label='Notifications']")), "F6 did not move to the notifications area")
      await inToast("Undo").focus()
      await page.keyboard.press("Enter")
      await wait(300)
      expect(await live.evaluate(() => document.activeElement !== document.body), "pressing undo with the keyboard lost focus")
      await toasts.first().focus()
      await page.keyboard.press("Escape")
      await wait(500)
      expect((await toasts.count()) === 0, "Escape did not close it")
    }),
    run("motion", async ({ live, press, expect, toasts, wait }) => {
      const seen = live.evaluate(async (el) => {
        const set = new Set()
        let t, from
        while (!(t = el.querySelector("[data-toast]"))) await new Promise(requestAnimationFrame)
        from = performance.now()
        while (performance.now() - from < 500) {
          set.add(Math.round(t.getBoundingClientRect().y * 2))
          await new Promise(requestAnimationFrame)
        }
        return set.size
      })
      await press("Save")
      expect((await seen) > 4, "it appears without motion")
      await wait(100)
      expect(await toasts.evaluate((el) => !!el.getAttribute("aria-labelledby")), "missing a name for screen readers")
    }),
    run("reduced motion", async ({ press, expect, toasts }) => {
      await press("Save")
      await toasts.waitFor()
      expect((await toasts.evaluate((el) => getComputedStyle(el).transitionProperty)) === "none", "effects still run")
    }, { reducedMotion: "reduce" }),
    run("phone", async ({ page, live, press, expect, toasts, wait }) => {
      for (const name of ["Delete 3 files", "Invite Ana"]) { await press(name); await wait(250) }
      await wait(300)
      await inside(live, toasts, expect)
      await shot(page, live, "stack-390")
    }, { viewport: { width: 390, height: 844 } }),
  ]
  await Promise.all([work(), work(), work()])
  return wrong
}
