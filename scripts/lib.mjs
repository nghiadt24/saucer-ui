import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

export const ROOT = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
export const p = (...parts) => join(ROOT, ...parts)
export const rel = (file) => relative(ROOT, file)
export const read = (file) => readFileSync(file, "utf8")

/** Tests must not ask GitHub for real: it answers only 60 questions an hour. Every page gets this star count instead. */
export function withStars(browser, count = 1234) {
  const open = browser.newContext.bind(browser)
  browser.newContext = async (options) => {
    const context = await open(options)
    await context.route("https://api.github.com/**", (route) => route.fulfill({ json: { stargazers_count: count }, headers: { "access-control-allow-origin": "*" } }))
    return context
  }
  return browser
}

export function walk(dir, test = () => true) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name)
    return entry.isDirectory() ? walk(file, test) : test(file) ? [file] : []
  })
}
