// Automated checks: stop the mistakes that can be measured before they reach review.
import { luminance, PAIRS } from "./contrast.mjs"
import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { basename, dirname } from "node:path"
import { p, read, rel, walk } from "./lib.mjs"
import { build } from "./registry.mjs"

const errors = []
const fail = (where, what) => errors.push(`${where}: ${what}`)

// 1. Components take their values from tokens only
const PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe"
const BANNED = [
  [/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i, "hard-coded hex colour"],
  [/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/i, "hard-coded colour"],
  [new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|outline|from|to|via|shadow|divide|decoration|placeholder|caret)-(?:(?:${PALETTE})-\\d{2,3}|white|black)\\b`), "a Tailwind colour instead of a token"],
  [/(?:^|[\s"'`:])-?(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y|rounded|text|size|w|h)-\[\d+(?:\.\d+)?px\]/, "made-up px value, add a token if a step is missing"],
  [/\bdark:/, "dark: variant, the dark theme belongs in the tokens"],
  [/—/, "em dash in visible text"],
  [/\p{Extended_Pictographic}/u, "emoji, use a real icon"],
]
for (const file of [...walk(p("src/components")), ...walk(p("src/blocks")), ...walk(p("src/drafts"))].filter((f) => /\.(tsx?|json)$/.test(f))) {
  read(file).split("\n").forEach((text, i) => {
    for (const [pattern, what] of BANNED) if (pattern.test(text)) fail(`${rel(file)}:${i + 1}`, what)
  })
}

// 2. Tokens exist in both themes and have enough contrast
const css = read(p("src/styles/tokens.css"))
const block = (selector) => {
  const body = css.match(new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ""
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}
const themes = { light: block(":root"), dark: block("\\.dark") }
for (const [a, b] of [["light", "dark"], ["dark", "light"]])
  for (const name of Object.keys(themes[a])) if (!name.startsWith("corner-") && !(name in themes[b])) fail("tokens.css", `--${name} is in the ${a} theme but missing from the ${b} theme`)

for (const [theme, tokens] of Object.entries(themes))
  for (const [fg, bg, min] of PAIRS) {
    const [x, y] = [luminance(tokens[fg]), luminance(tokens[bg])]
    if (x === null || y === null) { fail("tokens.css", `cannot read --${fg} or --${bg} (${theme}), expected the form oklch(L C H)`); continue }
    const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    if (ratio < min) fail("tokens.css", `${fg} on ${bg} (${theme}) is only ${ratio.toFixed(2)}, needs ${min}`)
  }

// 3. Every component has a states file, which the preview page and the tests run on
for (const file of walk(p("src/components"), (f) => f.endsWith(".tsx") && !f.endsWith(".states.tsx")))
  if (!existsSync(file.replace(/\.tsx$/, ".states.tsx"))) fail(rel(file), "has no .states.tsx file for the preview page")

// The docs on the site must match the code: every component, with prop names that match the real types.
const { catalog } = await import(p("src/site/catalog.ts"))
const { pages } = await import(p("src/site/docs/pages.ts"))
for (const c of catalog) {
  if (!existsSync(p("src/components", c.id))) fail("src/site/catalog.ts", `there is no component ${c.id}`)
  if (!(c.id in pages)) fail("src/site/docs/pages.ts", `${c.id} has no docs yet`)
}
for (const dir of walk(p("src/components"), (f) => f.endsWith(".states.tsx")).map((f) => basename(dirname(f)))) if (!catalog.some((c) => c.id === dir)) fail("src/site/catalog.ts", `${dir} is missing`)
for (const [id, page] of Object.entries(pages)) {
  for (const e of page.examples) if (!existsSync(p("src/site/docs/examples", id, `${e.file}.tsx`))) fail("src/site/docs/pages.ts", `${id} is missing the example ${e.file}`)
  for (const { title, from, list } of page.props) {
    const real = new Map(from.flatMap((where) => {
      const [dir, type] = where.split(":")
      const code = walk(p("src/components", dir), (f) => /\.tsx?$/.test(f)).map(read).join("\n")
      const line = code.match(new RegExp(`export type ${type}(?:<.*>)? = .*`))?.[0] ?? fail("src/site/docs/pages.ts", `${id}: type ${where} not found`) ?? ""
      const body = line.endsWith("{") ? code.slice(code.indexOf(line) + line.length).split("\n}")[0] : (line.match(/\{(.*)\}/)?.[1] ?? "").split("; ").map((l) => `\n  ${l.trim()}`).join("")
      return [...body.matchAll(/^  "?([\w-]+)"?(\??):/gm)].map((m) => [m[1], !m[2]])
    }))
    for (const [name, must] of real) {
      const said = list.find((l) => l.name === name)
      if (!said) fail("src/site/docs/pages.ts", `${id}, ${title}: prop ${name} is missing`)
      else if (!!said.must !== must) fail("src/site/docs/pages.ts", `${id}, ${title}: ${name} is ${must ? "required" : "optional"} in the code`)
    }
    for (const l of list) if (!real.has(l.name)) fail("src/site/docs/pages.ts", `${id}, ${title}: ${l.name} is not in the code`)
  }
}

// An AI can only pick a finished screen that its guide mentions.
const guide = read(p("src/site/docs/screens.ts"))
for (const i of build({ catalog, pages })) if (i.type === "registry:block" && !guide.includes(`id: "${i.name}"`)) fail("src/site/docs/screens.ts", `does not mention the screen ${i.name}`)

// The Theming page has to explain every colour name.
const { names } = await import(p("src/site/theming/names.ts"))
const told = names.flatMap((g) => g.list.map(([n]) => n))
for (const n of Object.keys(themes.light)) if (!told.includes(n)) fail("src/site/theming/names.ts", `--${n} is missing`)
for (const n of told) if (!(n in themes.light)) fail("src/site/theming/names.ts", `--${n} is not in tokens.css`)

// 4. The two-layer rule: frames, menus, dialogs and cards are a raised sheet on a sunken tray. Buttons and chips are exempt.
// A tooltip holds one line and an accordion has nothing to put on a tray, so both are the other way round: one sheet and no tray.
const RAISED = ["action-menu", "chart", "command-menu", "dialog", "file-upload", "loading", "project-card", "prompt-input", "search-filter", "select", "sheet", "sidebar", "table", "tabs", "toast"]
const source = (dir) => walk(dir, (f) => f.endsWith(".tsx") && !f.endsWith(".states.tsx")).map(read).join("\n")
for (const { id } of catalog) {
  const where = `src/components/${id}`, code = source(p(where)), noTray = ["tooltip", "accordion"].includes(id)
  if (!RAISED.includes(id) && !/\bshadow-2\b/.test(code)) continue
  if (noTray && (code.match(/"[^"\n]*"/g) ?? []).some((c) => /\bbg-muted\b/.test(c) && /(?<![\w-])p-[\d.]+/.test(c))) fail(where, "takes no tray")
  const missing = [...(noTray ? [] : [[/\bbg-muted\b/, "the sunken bg-muted"]]), [/\bbg-card\b/, "the raised bg-card"], [/\bshadow-[12]\b/, "shadow-1 or shadow-2"]].filter(([re]) => !re.test(code)).map(([, name]) => name)
  if (missing.length) fail(where, `breaks the two-layer rule, missing ${missing.join(", ")}`)
}

// 5. Everything moves, everything can stop moving, and corners are soft rather than round
for (const { id } of catalog) {
  const where = `src/components/${id}`
  let code = source(p(where))
  // `press` in src/lib/motion.ts already carries its own transition and motion-reduce.
  if (/\bpress\b.*from "@\/lib\/motion"/.test(code)) code += " transition motion-reduce: "
  const missing = [[/\btransition\b|\banimate-/, "a transition"], [/\bmotion-reduce:/, "motion-reduce:"]].filter(([re]) => !re.test(code)).map(([, name]) => name)
  if (missing.length) fail(where, `missing ${missing.join(" and ")}`)
  if (/\brounded-full\b/.test(code) && !/\bRadio\b/.test(code)) fail(where, "uses rounded-full, only a radio may")
}

// 6. The only pictures in the repository are the ones made for the site
const files = execFileSync("git", ["-C", p(), "ls-files", "-co", "--exclude-standard"], { encoding: "utf8" }).split("\n")
for (const f of files) if (/\.(png|jpe?g|webp|gif|avif|bmp|tiff?|mp4|mov|webm)$/i.test(f) && !f.startsWith("src/site/photos/") && !f.startsWith(".github/")) fail(f, "picture or video outside src/site/photos")

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"))
  console.error(`\n${errors.length} errors.`)
  process.exit(1)
}
console.log("✓ All checks passed.")
