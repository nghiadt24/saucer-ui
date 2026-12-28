import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

export const ROOT = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "")
export const p = (...parts) => join(ROOT, ...parts)
export const rel = (file) => relative(ROOT, file)
export const read = (file) => readFileSync(file, "utf8")

export function walk(dir, test = () => true) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name)
    return entry.isDirectory() ? walk(file, test) : test(file) ? [file] : []
  })
}
