// Test the published build: pages have their text, hydrate cleanly and leak no source.
//   pnpm live                      test the local dist/site
//   pnpm live https://domain        test the real site
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname } from "node:path"
import { chromium } from "playwright"
import { p, withStars } from "./lib.mjs"

const root = p("dist/site"), wrong = []
const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain", ".xml": "application/xml", ".md": "text/markdown", ".json": "application/json" }
// Serve files the way Vercel does with cleanUrls.
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://x").pathname
  if (path === "/vercel.json") return res.writeHead(404).end()
  if (path.endsWith(".html")) return res.writeHead(308, { location: path.slice(0, -5) }).end()
  const file = root + (path === "/" ? "/index.html" : extname(path) ? path : `${path}.html`)
  if (!existsSync(file)) return res.writeHead(404, { "content-type": "text/html" }).end(readFileSync(`${root}/404.html`))
  res.writeHead(200, { "content-type": type[extname(file)] }).end(readFileSync(file))
})
let origin = process.argv[2]?.replace(/\/$/, "")
if (!origin) { await new Promise((done) => server.listen(0, done)); origin = `http://localhost:${server.address().port}` }

const paths = ["/", "/try", "/theming", "/projects", "/customers", "/chat", "/images", "/settings", "/dashboard", "/sign-in", "/components", ...(await (await fetch(`${origin}/sitemap.xml`)).text()).matchAll(/<loc>https:\/\/[^/]+(\/components\/[^<]+)</g).map((m) => m[1])]
if (paths.length < 20) wrong.push(`the sitemap has only ${paths.length} pages`)
const browser = withStars(await chromium.launch())
const queue = [["light", 1280], ["dark", 390]].flatMap(([look, width]) => paths.map((path) => [path, look, width]))
await Promise.all(Array.from({ length: 5 }, async () => {
  while (queue.length) {
    const [path, look, width] = queue.shift(), at = `${path} ${look} ${width}`
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US" })
    const land = []
    // A mismatch between the HTML and React is reported here too.
    page.on("pageerror", (e) => wrong.push(`${at}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${at}: ${m.text()}`))
    page.on("response", (r) => { if (r.status() >= 400) wrong.push(`${at}: ${r.status()} ${r.url()}`); if (/(day|night)[^/]*\.webp/.test(r.url())) land.push(r.url()) })
    await page.goto(origin + path, { timeout: 30000 })
    await page.waitForTimeout(500)
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wrong.push(`${at}: horizontal overflow`)
    // The image maker shows day and night photos side by side on purpose.
    if (path !== "/images" && land.some((u) => u.includes(look === "light" ? "night" : "day"))) wrong.push(`${at}: also downloads the other theme's photo`)
    // It really clicks, it is not just a picture.
    const label = look === "dark" ? "Use light theme" : "Use dark theme"
    await page.getByRole("button", { name: label }).click({ timeout: 5000 }).catch(() => wrong.push(`${at}: the theme button is not hydrated`))
    if ((await page.evaluate(() => document.documentElement.classList.contains("dark"))) !== (look === "light")) wrong.push(`${at}: the theme button does not change the theme`)
    await page.close()
  }
}))
// Try on the home page must land right on the controls, and the sample screen must work.
for (const width of [1280, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  await page.goto(origin)
  await page.getByRole("banner").getByRole("link", { name: "Try it free" }).click()
  await page.waitForURL(/\/try$/); await page.waitForTimeout(1200)
  const { y } = await page.getByRole("checkbox", { name: "Text field" }).boundingBox()
  if (y < 64 || y > 700) wrong.push(`try ${width}: the controls sit at ${Math.round(y)}`)
  await page.getByRole("checkbox", { name: "Select" }).click()
  if (!(await page.getByRole("region", { name: "Prompt for your AI" }).innerText()).includes("@saucer/select")) wrong.push(`try ${width}: turning a piece on does not change the prompt`)
  await page.close()
}
// The finished screens work on sample data, and the bar above leads from one to the next.
for (const width of [1280, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  const step = (name, job) => job().catch((e) => wrong.push(`${name} ${width}: ${e.message.split("\n")[0]}`))
  const go = (name) => page.getByRole("navigation", { name: "Finished screens" }).getByRole("link", { name }).click()
  const fits = async (name) => { if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight + 1)) wrong.push(`${name} ${width}: the page scrolls around the screen`) }
  page.setDefaultTimeout(8000)
  await page.goto(`${origin}/projects`)
  await step("customers", async () => { await go("Customers"); await page.waitForURL(/\/customers$/); await page.locator("[data-opener]", { hasText: "Mia Alvarez" }).click(); await page.getByRole(width > 1000 ? "complementary" : "dialog", { name: "Mia Alvarez" }).waitFor() })
  await page.goto(`${origin}/customers`)
  await step("chat", async () => { await go("Chat"); await page.waitForURL(/\/chat$/); await page.getByRole("textbox").first().fill("Pick photos for the shop"); await page.keyboard.press("Enter"); await page.getByText("These four share one light source").filter({ visible: true }).first().waitFor() })
  await page.goto(`${origin}/chat`)
  await step("images", async () => { await go("Images"); await page.waitForURL(/\/images$/); await page.getByRole("textbox").first().fill("Pottery on a table"); await page.keyboard.press("Enter"); await page.getByText("Pottery on a table").filter({ visible: true }).last().waitFor(); await page.waitForTimeout(500) })
  await fits("images")
  await page.goto(`${origin}/images`)
  await step("settings", async () => { await go("Settings"); await page.waitForURL(/\/settings$/); await page.getByRole("radio", { name: /Studio/ }).click(); if (width < 1000) await page.getByRole("button", { name: "Review" }).click(); await page.getByRole("button", { name: "Confirm change" }).click(); await page.getByText("You are now on Studio").first().waitFor() })
  await fits("settings")
  await step("dashboard", async () => { await page.goto(`${origin}/dashboard`); const said = page.getByRole("region", { name: "Runs", exact: true }); await said.getByRole("slider").waitFor(); const before = await said.innerText(); await page.getByRole("button", { name: "Period" }).click(); await page.getByRole("button", { name: "Last 7 days" }).click(); await page.waitForFunction((old) => document.querySelector('section[aria-label="Runs"]')?.innerText !== old, before) })
  await fits("dashboard")
  await step("sign in", async () => { await page.goto(`${origin}/sign-in`); await page.getByRole("tab", { name: "Create account" }).click(); await page.getByLabel("Name", { exact: true }).fill("Mia"); await page.getByLabel("Email").fill("mia@example.com"); await page.getByLabel("Password", { exact: true }).fill("long enough"); await page.getByRole("button", { name: "Create account" }).click(); await page.getByLabel("6-digit code").fill("123456"); await page.getByText("You're in").waitFor() })
  await fits("sign in")
  await page.close()
}
// Pages are built once and read for months, so nothing in the HTML may depend on the build date.
for (const path of ["/projects", "/customers", "/chat", "/images", "/settings", "/dashboard", "/sign-in"]) {
  const page = await browser.newPage()
  page.on("console", (m) => m.type() === "error" && wrong.push(`${path} read 100 days later: ${m.text().slice(0, 200)}`))
  page.on("pageerror", (e) => wrong.push(`${path} read 100 days later: ${e.message.slice(0, 200)}`))
  await page.clock.setFixedTime(Date.now() + 100 * 864e5)
  await page.goto(origin + path); await page.waitForTimeout(600); await page.close()
}
// A mistyped address gets our own page, with a way back.
for (const path of ["/nope", "/components/nope"]) {
  const page = await browser.newPage(), res = await page.goto(origin + path)
  if (res.status() !== 404) wrong.push(`${path}: should return 404`)
  await page.getByRole("button", { name: "Go to the home page" }).click({ timeout: 5000 }).then(() => page.waitForURL(`${origin}/`), () => wrong.push(`${path}: Saucer's 404 page is missing`))
  await page.close()
}
// Visitors without JavaScript still see the text.
const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
for (const [path, text] of [["/", "Components that sit together"], ["/", "What is Saucer UI?"], ["/", "Built the booking form"], ["/components/button", "While it works"], ["/theming", "Make it look like yours"], ["/try", "Build a screen right here"]]) {
  await plain.goto(origin + path)
  if (!(await plain.getByText(text).filter({ visible: true }).first().isVisible())) wrong.push(`${path}: "${text}" is not visible without JavaScript`)
}
for (const path of ["/registry.json", "/src/components/prompt-input/prompt-input.tsx", "/vercel.json"]) if ((await fetch(origin + path)).status !== 404) wrong.push(`${path} is exposed`)
for (const path of ["/robots.txt", "/skill.md", "/.well-known/agent-skills/index.json", "/llms.txt", "/og.jpg", "/components/button.md", "/license.txt", "/r/registry.json", "/r/theme.json", "/r/button.json", "/r/prompt-input.json", "/r/projects-screen.json", "/components/card-grid.md", "/screens/projects-screen.md", "/screens/customers-screen.md", "/screens/chat-screen.md", "/screens/image-screen.md", "/screens/settings-screen.md", "/screens/dashboard-screen.md", "/screens/sign-in-screen.md"]) if (!(await fetch(origin + path)).ok) wrong.push(`${path} is missing`)
// Everything a component needs has to download, or the install breaks halfway.
for (const item of (await (await fetch(`${origin}/r/registry.json`)).json()).items ?? [])
  for (const need of [item.name, ...(item.registryDependencies ?? []).filter((n) => n.startsWith("http")).map((n) => n.match(/\/r\/(.+)\.json/)[1])])
    if (!(await fetch(`${origin}/r/${need}.json`)).ok) wrong.push(`${item.name} needs ${need}, which does not download`)
await browser.close()
server.close()
if (wrong.length) { console.error([...new Set(wrong)].map((w) => `✗ ${w}`).join("\n")); process.exit(1) }
console.log(`✓ ${paths.length} pages read without JavaScript, hydrate cleanly and leak no source.`)
// Open connections to the real site would keep the process alive.
process.exit(0)
