// Take the README pictures again, in light and dark, with see-through corners. Run it after the look of the set changes.
//   pnpm readme [name]
import { execFileSync } from "node:child_process"
import { rmSync } from "node:fs"
import { chromium } from "playwright"
import { createServer } from "vite"
import { p, withStars } from "./lib.mjs"

const server = await createServer({ root: p(), logLevel: "error", server: { port: 0, strictPort: false } })
await server.listen()
const origin = `http://localhost:${server.httpServer.address().port}`
const browser = withStars(await chromium.launch())
// A picture cannot be pressed, so controls that only make sense on the site are left out.
const style = `
  html, body { background: transparent !important }
  header, [data-places], [data-intro] div:has(> button) { display: none !important }
  [data-hero] { padding: 0 !important }
  [data-hero] > div { min-height: 0 !important; height: 740px; padding: 0 72px !important; grid-template-columns: 1.2fr 1fr !important; align-items: center }
  [data-hero] h1 { font-size: 104px !important; max-width: none !important }
  [data-hero] [data-intro] { gap: 28px }
  [data-part=wall] { height: 800px; overflow: clip; mask: none !important; padding: 24px !important; border-radius: 28px; background: var(--background) }
  [data-finished] { box-shadow: none !important; padding-bottom: 6px !important }
  [data-finished] > :not([data-page]) { display: none !important }`

const only = process.argv[2]
for (const look of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5, colorScheme: look, reducedMotion: "reduce", locale: "en-US" })
  await page.goto(`${origin}/home.html`, { waitUntil: "networkidle", timeout: 60000 })
  await page.getByRole("radio", { name: "Ink", exact: true }).click()
  await page.addStyleTag({ content: style })
  const take = async (name, spot) => {
    if (only && name !== only) return
    await spot.scrollIntoViewIfNeeded(); await page.mouse.move(0, 0); await page.waitForTimeout(900)
    const raw = p(`.shots/readme-${name}-${look}.png`)
    await spot.screenshot({ path: raw, omitBackground: true })
    execFileSync("cwebp", ["-quiet", "-q", "84", raw, "-o", p(`.github/${name}-${look}.webp`)])
    rmSync(raw)
  }
  await take("cover", page.locator("[data-hero] > div"))
  await page.setViewportSize({ width: 1440, height: 900 })
  await take("wall", page.locator("[data-part=wall]"))
  for (const name of ["projects", "customers", "chat", "images", "settings", "dashboard", "sign-in"]) await take(name, page.locator("[data-finished]", { has: page.locator(`a[href="/${name}"]`) }))
  await page.close()
}
await browser.close(); await server.close()
console.log("✓ Pictures saved in .github.")
process.exit(0)
