// Try installing the whole kit into an existing shadcn project, with the same commands you would type.
//   pnpm build:site && node scripts/install.mjs <project folder> [--url] [name...]
// --url: install by full address, without registering @saucer first.
import { execFile } from "node:child_process"
import { createServer } from "node:http"
import { promisify } from "node:util"
import { pathToFileURL } from "node:url"
import { p } from "./lib.mjs"
import { release } from "./release.mjs"

const [dir, ...rest] = process.argv.slice(2)
const flag = rest.includes("--url"), only = rest.filter((r) => !r.startsWith("--"))
const { catalog, pages } = await import(pathToFileURL(p("node_modules/.cache/saucer-site/render.mjs")).href)
let kit = {}
const server = createServer((req, res) => {
  const item = kit[req.url.match(/^\/r\/([\w-]+)\.json/)?.[1]]
  res.writeHead(item ? 200 : 404, { "content-type": "application/json" }).end(item ? JSON.stringify(item) : "{}")
})
await new Promise((done) => server.listen(0, done))
const origin = `http://localhost:${server.address().port}`
kit = release({ catalog, pages, origin })
const run = async (...args) => {
  const { stdout, stderr } = await promisify(execFile)("npx", ["-y", "shadcn@latest", ...args], { cwd: dir, maxBuffer: 1e7 })
  console.log(`$ shadcn ${args.join(" ").slice(0, 110)}\n${(stdout + stderr).trim().split("\n").slice(-12).join("\n")}`)
}
const names = only.length ? only : [...catalog.map((c) => c.id), ...Object.values(kit).filter((i) => i.type === "registry:block").map((i) => i.name)]
try {
  if (!flag) await run("registry", "add", `@saucer=${origin}/r/{name}.json`)
  await run("add", "-y", ...names.map((n) => (flag ? `${origin}/r/${n}.json` : `@saucer/${n}`)))
} catch (e) { console.error(e.stdout, e.stderr); process.exitCode = 1 }
server.close(); server.closeAllConnections()
