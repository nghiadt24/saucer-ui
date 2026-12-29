// Take the home page pictures of the finished screens again, straight from the live demos. Run it after a screen changes.
//   pnpm covers [name]
import { execFileSync } from "node:child_process"
import { rmSync } from "node:fs"
import { chromium } from "playwright"
import { createServer } from "vite"
import { p } from "./lib.mjs"

// How wide each screen is when pictured, and what to do first. Narrower means larger text on the home page.
const poses = {
  projects: [1040],
  customers: [1360, async (page) => { await page.locator("[data-opener]", { hasText: "Noah Bennett" }).click(); await page.getByRole("complementary", { name: "Noah Bennett" }).waitFor() }],
  chat: [1040],
  images: [1200],
  settings: [1440, async (page) => { await page.getByRole("radio", { name: /Studio/ }).click(); await page.getByRole("button", { name: "Confirm change" }).waitFor() }],
  dashboard: [1440, async (page) => { await page.getByRole("slider").first().waitFor() }],
  // The last of an odd number takes the whole row, so it needs more pixels and a flatter shape.
  "sign-in": [1440, async (page) => { await page.waitForFunction(() => [...document.images].some((i) => i.naturalWidth && i.checkVisibility())) }, 2160, 5 / 12],
}
const bar = 64
const server = await createServer({ root: p(), logLevel: "error", server: { port: 0, strictPort: false } })
await server.listen()
const origin = `http://localhost:${server.httpServer.address().port}`
const browser = await chromium.launch()
const only = process.argv[2]
for (const [name, [width, pose, wide = 1440, shape = 0.625]] of Object.entries(poses).filter(([name]) => !only || name === only)) for (const [time, look] of [["day", "light"], ["night", "dark"]]) {
  const page = await browser.newPage({ viewport: { width, height: width * shape + bar }, deviceScaleFactor: wide / width, colorScheme: look, reducedMotion: "reduce", locale: "en-US" })
  await page.goto(`${origin}/${name}`, { waitUntil: "networkidle", timeout: 60000 })
  await pose?.(page)
  await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(800)
  const raw = p(`.shots/cover-${name}-${time}.png`)
  await page.screenshot({ path: raw, clip: { x: 0, y: bar, width, height: width * shape } })
  execFileSync("cwebp", ["-quiet", "-q", "82", raw, "-o", p(`src/site/photos/screen-${name}-${time}.webp`)])
  rmSync(raw); await page.close()
}
await browser.close(); await server.close()
console.log("✓ Pictures saved in src/site/photos.")
process.exit(0)
