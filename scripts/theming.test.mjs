// Theming page: every mixed colour stays readable, and the copied code matches the preview.
import { luminance, PAIRS } from "./contrast.mjs"
import { p, read } from "./lib.mjs"
import { corners, greys, makeTheme, readBase, start, toCss } from "../src/site/theming/theme.ts"

export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const guard = (name, body) => body().catch((e) => wrong.push(`${name}: ${e.message.split("\n")[0]}`))

  // A grid of 343 colours, three greys, with and without colouring the marks.
  const base = readBase(read(p("src/styles/tokens.css")))
  const steps = ["00", "2b", "55", "80", "aa", "d5", "ff"]
  const bad = new Map()
  for (const r of steps) for (const g of steps) for (const b of steps) for (const grey of Object.keys(greys)) for (const marks of [true, false]) {
    const theme = makeTheme(base, { ...start, brand: `#${r}${g}${b}`, grey, marks })
    for (const look of ["light", "dark"]) {
      const all = { ...base[look], ...theme[look] }
      for (const [fg, bg, min] of PAIRS) {
        const [x, y] = [luminance(all[fg]), luminance(all[bg])]
        const ratio = x === null || y === null ? 0 : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
        if (ratio < min) bad.set(`${fg} on ${bg} ${look}`, `#${r}${g}${b} ${grey} is only ${ratio.toFixed(2)}, needs ${min}`)
      }
    }
  }
  for (const [pair, why] of bad) wrong.push(`${pair}: ${why}`)
  expect(toCss(makeTheme(base, start)) === "", "the default palette still generates code")

  const open = async (width, look) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US" })
    page.setDefaultTimeout(5000)
    page.on("pageerror", (e) => wrong.push(`${width} ${look}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${width} ${look}: ${m.text()}`))
    await page.goto(url, { timeout: 30000 })
    await page.getByRole("heading", { level: 1 }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(700)
    return page
  }

  await Promise.all([
    ...[[1440, "light"], [1440, "dark"], [768, "light"], [390, "light"], [390, "dark"], [360, "light"]].map(([width, look]) => guard(`${width} ${look}`, async () => {
      const page = await open(width, look)
      expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${width} ${look}: horizontal overflow`)
      const odd = (await page.locator("body").innerText()).match(/\S*[\u00E0-\u1EF9\u2014\u00B7]\S*/)
      expect(!odd, `found "${odd?.[0]}"`)
      // Two swatches that touch look like a switch.
      const gap = await page.locator("[data-swatches]").first().evaluate((e) => e.children[1].getBoundingClientRect().left - e.children[0].getBoundingClientRect().right)
      expect(gap >= 8, `${width} ${look}: the two swatches touch`)
      await page.screenshot({ path: `.shots/theming-${width}-${look}.png`, fullPage: true })
      if (width !== 768) await page.getByRole("tabpanel").last().screenshot({ path: `.shots/theming-names-${width}-${look}.png` })
      await page.close()
    })),
    guard("colour mixing", async () => {
      const page = await open(1440, "light")
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
      const send = page.locator("[data-part=preview]").getByRole("button", { name: "Send invite" })
      const look = () => send.evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderRadius] })
      const field = page.getByRole("textbox", { name: "Main colour" })
      const first = await look()
      await field.fill("#ffd400")
      await page.waitForTimeout(400)
      const honey = await look()
      expect(honey[0] !== first[0], "typing a colour code does not change the button")
      await page.getByText("Shifted a little to stay readable.").waitFor()
      await field.fill("#12")
      await page.getByText("Use six digits").first().waitFor()
      expect((await look())[0] === honey[0], "an invalid code still changes the colour")
      await field.fill("7B2A72")
      await page.waitForTimeout(400)
      expect((await look())[0] !== honey[0], "a code without # is not accepted")
      await page.getByRole("combobox", { name: "Corners" }).click()
      await page.getByRole("option", { name: "Sharp" }).click()
      await page.waitForTimeout(300)
      expect((await look())[1] === corners.sharp[0], `changing corners leaves the button radius at ${(await look())[1]}`)
      // A menu opened from the preview has to carry its theme.
      await page.locator("[data-part=preview]").getByRole("combobox", { name: "Role" }).click()
      expect(await page.getByRole("option", { name: "Viewer" }).evaluate((e) => !!e.closest("[data-theme=yours]")), "the menu opens outside the themed area")
      await page.keyboard.press("Escape")
      await page.getByRole("button", { name: "Copy CSS" }).click()
      await page.getByText("CSS copied").first().waitFor()
      const code = await page.evaluate(() => navigator.clipboard.readText())
      expect(code.startsWith(":root {") && code.includes(".dark {") && code.includes("--corner-control: 6px"), "the copied code is missing parts")
      // Pasting the code into a real page must give a button outside the preview the same colour.
      const want = (await look())[0]
      await page.addStyleTag({ content: code })
      await page.mouse.move(2, 400)
      await page.waitForTimeout(400)
      expect((await page.getByRole("button", { name: "Copy CSS" }).evaluate((e) => getComputedStyle(e).backgroundColor)) === want, "the pasted code gives a different colour from the preview")
      await page.getByRole("button", { name: "Reset" }).click()
      await page.getByText("there is nothing to add").waitFor()
      await page.getByRole("button", { name: "Ocean" }).click()
      expect((await page.getByRole("button", { name: "Ocean" }).getAttribute("aria-pressed")) === "true", "the preset colour is not marked")
      await page.close()
    }),
  ])
  return wrong
}
