// Loading: placeholder then content, no layout shift, no flash on fast loads, reduced motion.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const run = async (name, options, body, theme = "light") => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const live = page.locator(`[data-theme=${theme}] [data-state]`).first()
      const again = async (n) => live.getByRole("button", { name: n, exact: true }).click()
      const shot = (n) => live.screenshot({ path: `.shots/loading-${n}.png` })
      const kind = async (n) => {
        await live.getByRole("combobox").click()
        await page.getByRole("option", { name: n, exact: true }).click()
      }
      await live.getByRole("button", { name: "Reload" }).waitFor()
      await page.evaluate(() => document.fonts.ready)
      await body({ page, live, again, shot, kind })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }
  const busy = (live) => live.locator("[aria-busy=true]")
  const box = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height].map(Math.round) })

  await Promise.all([
    ...["light", "dark"].map((theme) => run(`grid ${theme}`, {}, async ({ page, live, again, shot }) => {
      await again("Reload")
      await page.waitForTimeout(900)
      expect((await live.getByRole("status").first().textContent()) === "Loading projects", "loading is not announced to screen readers")
      expect((await live.getByRole("article").count()) === 0, "real cards exist while loading")
      const before = await box(busy(live))
      await shot(`waiting-${theme}`)
      await page.waitForTimeout(500)
      await shot(`waiting2-${theme}`)
      await live.getByRole("article").first().waitFor()
      await page.waitForTimeout(110)
      await shot(`leaving-${theme}`)
      await page.waitForTimeout(900)
      expect((await live.locator("[aria-hidden] .pointer-events-none, [aria-hidden].pointer-events-none").count()) === 0, "placeholder is still in the page after loading")
      expect((await busy(live).count()) === 0, "still marked busy after loading")
      expect((await live.getByRole("status").first().textContent()) === "", "still announced as loading after loading")
      const after = await box(live.locator("[aria-busy=false]"))
      expect(Math.abs(before[1] - after[1]) <= 4, `grid height was ${before[1]} then ${after[1]}`)
    }, theme)),
    ...[["List", "list"], ["One card", "card"]].map(([n, file]) => run(n, {}, async ({ page, live, shot, kind }) => {
      await kind(n)
      await page.waitForTimeout(900)
      const before = await box(busy(live))
      await shot(file)
      await live.locator("[aria-busy=false]").waitFor()
      await page.waitForTimeout(900)
      const after = await box(live.locator("[aria-busy=false]"))
      expect(Math.abs(before[1] - after[1]) <= 4, `${n} height was ${before[1]} then ${after[1]}`)
    })),
    run("fast load", {}, async ({ page, live, again }) => {
      const most = live.evaluate((el) => new Promise((done) => {
        let most = 0
        const from = performance.now()
        const step = () => {
          const layer = [...el.querySelectorAll("[aria-hidden].pointer-events-none")].find((e) => e.className.includes("delay-200"))
          if (window.quick && layer) most = Math.max(most, Number(getComputedStyle(layer).opacity))
          performance.now() - from < 1800 ? requestAnimationFrame(step) : done(most)
        }
        step()
      }))
      await live.getByRole("button", { name: "Load fast" }).evaluate((b) => { b.click(); requestAnimationFrame(() => { window.quick = true }) })
      const seen = await most
      expect(seen < 0.1, `placeholder flashes to ${seen} on a fast load`)
      expect((await live.getByRole("article").count()) === 4, "no cards after a fast load")
      await again("Reload")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async ({ page, live }) => {
      await page.waitForTimeout(800)
      const moving = await live.evaluate((e) => e.getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity).length)
      expect(moving === 0, `${moving} loops still run with reduced motion`)
      await live.getByRole("article").first().waitFor()
      await page.waitForTimeout(400)
      expect((await live.getByRole("article").count()) === 4, "no cards with reduced motion")
    }),
  ])
  return wrong
}
