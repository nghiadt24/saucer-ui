// Screenshot the preview page into .shots (not committed) and test real behaviour in the browser.
//   pnpm shots [id]
//   pnpm shots --part=1/2   half of the tests. Running 1/2 and 2/2 together is nearly twice as fast, do not split further.
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { chromium } from "playwright"
import { createServer } from "vite"
import { p, withStars } from "./lib.mjs"

const [part, parts] = process.argv.find((a) => a.startsWith("--part="))?.slice(7).split("/").map(Number) ?? [1, 1]
const only = process.argv.slice(2).find((a) => !a.startsWith("--"))
const dirs = (d) => readdirSync(p(d), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
const targets = [
  ...(existsSync(p("src/drafts")) ? dirs("src/drafts") : []).flatMap((id) => readdirSync(p("src/drafts", id)).filter((f) => /^[abc]\.tsx$/.test(f)).map((f) => [`${id}-${f[0]}`, f[0]])),
  ...dirs("src/components").map((id) => [id, id]),
  // The finished screens, one page per situation and theme.
  ...["full/light", "full/dark", "empty/light", "empty/dark", "loading/light", "loading/dark", "offline/light", "offline/dark"].map((key) => ["projects-screen", key]),
  ...["full/light", "full/dark", "empty/light", "loading/light", "offline/dark"].flatMap((key) => [["customers-screen", key], ["chat-screen", key], ["image-screen", key]]),
  ["image-screen", "no-quota/light"],
  ...["signIn/light", "signUp/dark", "code/light", "sent/dark", "expired/light", "plain/dark"].map((key) => ["sign-in-screen", key]),
  ...["ai/light", "saas/dark", "new/light", "loading/light", "some/dark", "down/light", "lean/light"].map((key) => ["dashboard-screen", key]),
  ...["full/light", "full/dark", "late/light", "free/light", "look/light", "loading/light", "offline/dark"].map((key) => ["settings-screen", key]),
].filter(([id]) => !only || id === only).filter((_, i) => i % parts === part - 1)

// When running in parts the other part writes to the same folder, so do not clear it.
if (parts === 1 && !only) rmSync(p(".shots"), { recursive: true, force: true })
mkdirSync(p(".shots"), { recursive: true })
const server = await createServer({ root: p(), server: { port: 0, strictPort: false }, logLevel: "error" })
await server.listen()
const origin = `http://localhost:${server.httpServer.address().port}`
const browser = withStars(await chromium.launch())
const problems = []

// Too many pages at once load too slowly and report false errors, so run them in turns.
async function pool(jobs, size) {
  const queue = [...jobs]
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await queue.shift()() }))
}

const shoot = targets.flatMap(([id, key]) =>
  [1440, 390].map((width) => async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: width === 390 ? 2 : 1 })
    const where = `${id}/${key} at ${width}px`
    page.on("pageerror", (e) => problems.push(`${where}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && problems.push(`${where}: ${m.text()}`))
    await page.goto(`${origin}/#${id}/${key}`)
    await page.locator("[data-state]").first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    if (await page.evaluate(() => scrollY)) problems.push(`${where}: the page scrolls by itself on load`)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (over > 0) problems.push(`${where}: ${over}px of horizontal overflow`)
    // Things inside a horizontally scrolling row may be wider than the frame, since the row clips them.
    const cut = await page.evaluate(() => {
      const scrolls = (e) => !!e && !e.dataset.state && (/auto|scroll/.test(getComputedStyle(e).overflowX) || scrolls(e.parentElement))
      // A picture larger than the frame that cuts it is on purpose. Text that is cut is not.
      const cropped = (e) => !e.textContent.trim() && (function up(f) { return !!f && !f.dataset.state && (/hidden|clip/.test(getComputedStyle(f).overflowX) || up(f.parentElement)) })(e.parentElement)
      return [...document.querySelectorAll("[data-state]")].filter((s) => [...s.querySelectorAll("*")].some((e) => e.getBoundingClientRect().right > s.getBoundingClientRect().right + 1 && !scrolls(e.parentElement) && !cropped(e))).map((s) => s.dataset.state)
    })
    if (cut.length) problems.push(`${where}: spills out of the frame in ${[...new Set(cut)].join(", ")}`)
    await page.screenshot({ path: p(".shots", `${id}-${key.replace("/", "-")}-${width}.png`), fullPage: true })
    await page.close()
  }),
)

// Behaviour tests: scripts/<id>.test.mjs exports test(browser, url), which returns a list of what is wrong.
const behave = ([id, key]) => async () => {
  if (!existsSync(p("scripts", `${id}.test.mjs`))) return
  const { test } = await import(`./${id}.test.mjs`)
  problems.push(...(await test(browser, `${origin}/#${id}/${key}`)).map((m) => `${id}/${key}: ${m}`))
}
// Tests measure motion, so they need an idle machine: shoot first, then test one at a time.
// Each test already opens several pages at once, so two together drop frames and report false failures.
await pool(shoot, parts > 1 ? 4 : 6)
await pool(targets.map(behave), 1)
// The home page is separate, not part of the preview.
if (part === parts && (!only || only === "home")) problems.push(...(await (await import("./home.test.mjs")).test(browser, `${origin}/home.html`)).map((m) => `home page: ${m}`))
if (part === parts && (!only || only === "home")) problems.push(...(await (await import("./finished.test.mjs")).test(browser, `${origin}/home.html`)).map((m) => `finished screens: ${m}`))
if (part === parts && (!only || only === "components")) problems.push(...(await (await import("./components.test.mjs")).test(browser, `${origin}/components`)).map((m) => `docs page: ${m}`))
for (const [name, title] of [["theming", "Theming page"]])
  if (part === 1 && (!only || only === name)) problems.push(...(await (await import(`./${name}.test.mjs`)).test(browser, `${origin}/${name}`)).map((m) => `${title}: ${m}`))
if (part === parts && (!only || only === "try")) problems.push(...(await (await import("./try.test.mjs")).test(browser, origin)).map((m) => `try page: ${m}`))
if (part === 1 && (!only || only === "smooth")) problems.push(...(await (await import("./smooth.test.mjs")).test(browser, origin)).map((m) => `smooth scrolling: ${m}`))
if (part === 1 && (!only || only === "projects")) problems.push(...(await (await import("./projects.test.mjs")).test(browser, `${origin}/projects`)).map((m) => `Projects screen: ${m}`))

await browser.close()
await server.close()
console.log(`Saved ${targets.length * 2} screenshots to .shots`)
if (problems.length) {
  console.error(problems.map((m) => `✗ ${m}`).join("\n"))
  process.exit(1)
}
console.log("✓ No overflow, no console errors, behaviour is correct.")
