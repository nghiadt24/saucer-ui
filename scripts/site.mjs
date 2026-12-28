// Build the website alone into dist/site for publishing, without the preview page.
//   pnpm build:site
import { createHash } from "node:crypto"
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { basename, dirname, extname, join } from "node:path"
import { pathToFileURL } from "node:url"
import { build } from "vite"
import { p, read, rel, walk } from "./lib.mjs"
import { release } from "./release.mjs"

const out = p("dist/site"), server = p("node_modules/.cache/saucer-site")
const base = { root: p(), mode: "site", publicDir: false, logLevel: "warn" }
await Promise.all([
  build({ ...base, build: { outDir: out, emptyOutDir: true, sourcemap: false } }),
  build({ ...base, ssr: { noExternal: true }, build: { ssr: "src/site/render.tsx", outDir: server, emptyOutDir: true, rollupOptions: { input: "src/site/render.tsx", output: { entryFileNames: "render.mjs" } } } }),
])
const { render, places, origin, listed, brand, catalog, pages, docs, screens, screenGuides, homeQuestions, register, skill, skillAbout, firstAsk } = await import(`${pathToFileURL(join(server, "render.mjs"))}?${Date.now()}`)

const save = (name, text) => { mkdirSync(dirname(join(out, name)), { recursive: true }); writeFileSync(join(out, name), text) }
const esc = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
const fileOf = (path) => (path === "/" ? "index.html" : `${path.slice(1)}.html`)
const guides = docs()

/** Structured data. Only state what the page itself says. */
function facts(place) {
  const site = { "@type": "WebSite", "@id": `${origin}/#site`, name: brand, alternateName: "Saucer", url: `${origin}/`, inLanguage: "en" }
  const page = { "@type": "WebPage", "@id": `${origin}${place.path}`, url: `${origin}${place.path}`, name: place.title, description: place.about, isPartOf: { "@id": site["@id"] }, inLanguage: "en" }
  const faq = (list) => ({ "@type": "FAQPage", mainEntity: list.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) })
  const graph = [site, page]
  if (place.path === "/") graph.push(faq(homeQuestions))
  if (place.piece) graph.push({ "@type": "BreadcrumbList", itemListElement: [["Components", "/components"], [catalog.find((c) => c.id === place.piece).name, place.path]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: origin + path })) })
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c")
}

const shells = Object.fromEntries([...new Set(places.map((x) => x.file))].map((f) => [f, readFileSync(join(out, `${f}.html`), "utf8")]))
for (const f of Object.keys(shells)) rmSync(join(out, `${f}.html`))
for (const place of places) {
  const url = origin + place.path
  const head = [
    `<title>${esc(place.title)}</title>`,
    `<meta name="description" content="${esc(place.about)}" />`,
    `<link rel="canonical" href="${url}" />`,
    place.hidden && `<meta name="robots" content="noindex" />`,
    guides[place.piece] && `<link rel="alternate" type="text/markdown" href="${place.path}.md" />`,
    ...[["og:type", "website"], ["og:site_name", brand], ["og:title", place.title], ["og:description", place.about], ["og:url", url], ["og:image", `${origin}/og.jpg`], ["og:image:width", "1200"], ["og:image:height", "630"], ["og:image:alt", "Saucer components on a seaside photo"]].map(([k, v]) => `<meta property="${k}" content="${esc(v)}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${facts(place)}</script>`,
  ].filter(Boolean).join("\n    ")
  const page = shells[place.file].replace(/<title>[\s\S]*?<\/title>/, () => head.split("\n")[0]).replace(/\s*<meta name="description"[^>]*>/, () => `\n    ${head.split("\n").slice(1).join("\n").trim()}`)
  save(fileOf(place.path), page.replace('<div id="root"></div>', () => `<div id="root">${render(place)}</div>`))
}

const shown = places.filter((x) => !x.hidden)
copyFileSync(p("src/site/photos/og.jpg"), join(out, "og.jpg"))
copyFileSync(p("src/site/license.txt"), join(out, "license.txt"))
save("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
save("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${shown.map((x) => `  <url><loc>${origin}${x.path}</loc></url>`).join("\n")}\n</urlset>\n`)
const kit = release({ catalog, pages, origin })
for (const [name, item] of Object.entries(kit)) save(`r/${name}.json`, `${JSON.stringify(item, null, 2)}\n`)
for (const [id, text] of Object.entries(guides)) save(`components/${id}.md`, text)
for (const [id, text] of Object.entries(screenGuides())) save(`screens/${id}.md`, text)
const line = (x, end = "") => `- [${x.piece ? catalog.find((c) => c.id === x.piece).name : x.title.split(" | ")[0]}](${origin}${x.path}${end}): ${x.about}`
// The guide for coding tools, with a standard index so `npx skills add <address>` can find it.
save("skill.md", skill())
save(".well-known/agent-skills/index.json", `${JSON.stringify({ $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json", skills: [{ name: "saucer-ui", type: "skill-md", description: skillAbout, url: "/skill.md", digest: `sha256:${createHash("sha256").update(skill()).digest("hex")}` }] }, null, 2)}\n`)
save("llms.txt", `# ${brand}\n\n> ${places[0].about}\n\nWriting code with it? Start at ${origin}/skill.md. It covers setup, picking a component, layout and theming. A person can paste this to a coding assistant: "${firstAsk}"\n\n${homeQuestions.map(([q, a]) => `${q} ${a}`).join("\n\n")}\n\nEverything is free and open source under the MIT license: ${origin}/license.txt\n\n## Install\n\n${register}\nnpx shadcn@latest add @saucer/button\n\n## Pages\n\n${shown.filter((x) => !x.piece).map((x) => line(x)).join("\n")}\n\n## Components\n\n${shown.filter((x) => x.piece).map((x) => line(x, ".md")).join("\n")}\n\n## Finished screens\n\n${screens.map((x) => `- [${x.name}](${origin}/screens/${x.id}.md): ${x.does}.`).join("\n")}\n`)

writeFileSync(`${out}/vercel.json`, `${JSON.stringify({
  cleanUrls: true,
  trailingSlash: false,
  redirects: [{ source: "/home", destination: "/", permanent: true }],
  headers: [
    { source: "/(.*)", headers: [...(listed ? [] : [{ key: "X-Robots-Tag", value: "noindex" }]), { key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    // Plain text versions duplicate the real pages, so they are for tools only and kept out of Google.
    { source: "/(.*)\\.md", headers: [{ key: "X-Robots-Tag", value: "noindex" }, { key: "Content-Type", value: "text/markdown; charset=utf-8" }] },
    // Do not cache /assets for long: Vercel applies it to 404s too, so anyone visiting during a release would keep a broken page for that long.
  ],
}, null, 2)}\n`)

// Stop before publishing: only the file types needed, with no source and nothing private.
const wrong = []
const allowed = new Set([".html", ".js", ".css", ".webp", ".woff2", ".svg"])
for (const file of walk(out)) {
  const name = file.slice(out.length + 1)
  if (name === "vercel.json") continue
  const extra = ["og.jpg", "robots.txt", "sitemap.xml", "llms.txt", "license.txt", "skill.md", ".well-known/agent-skills/index.json"].includes(name) || /^components\/[\w-]+\.(md|html)$|^screens\/[\w-]+\.md$/.test(name) || (name.startsWith("r/") && !!kit[name.slice(2, -5)])
  if (!extra && (!allowed.has(extname(file)) || !(name.startsWith("assets/") || /^[\w-]+\.html$/.test(name)))) wrong.push(`${name}: unexpected file`)
  if (/\.(html|js|css|md|txt|xml|json)$/.test(name)) for (const [word, why] of [[/[\w.+-]+@(?!example\.com\b)[\w-]+\.(com|vn|net|org)\b/, "an email address"], [/localhost|\/Users\//, "a local address"], [/sourceMappingURL/, "a source map"]]) {
    const found = readFileSync(file, "utf8").match(word)
    if (found) wrong.push(`${name}: leaks ${why} (${found[0]})`)
  }
}
// Search engines have to read the page without running JavaScript.
const titles = new Map(), abouts = new Map(), broken = new Set()
for (const place of places) {
  const at = place.path, page = readFileSync(join(out, fileOf(at)), "utf8")
  const words = page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").split(/\s+/).length
  if (words < (place.hidden ? 40 : 90)) wrong.push(`${at}: the HTML has only ${words} words`)
  if ((page.match(/<h1[\s>]/g) ?? []).length !== 1) wrong.push(`${at}: needs exactly one h1`)
  if ((page.match(/<title>/g) ?? []).length !== 1 || (page.match(/<meta name="description"/g) ?? []).length !== 1 || !page.includes(`rel="canonical" href="${origin}${at}"`)) wrong.push(`${at}: head tags are missing or duplicated`)
  if (place.title.length > 65) wrong.push(`${at}: title is ${place.title.length} characters, over 65`)
  if (place.about.length < 50 || place.about.length > 200) wrong.push(`${at}: description is ${place.about.length} characters, needs 50 to 200`)
  for (const [seen, text] of [[titles, place.title], [abouts, place.about]]) { if (seen.has(text)) wrong.push(`${at}: same text as ${seen.get(text)}`); seen.set(text, at) }
  JSON.parse(page.match(/ld\+json">([\s\S]*?)<\/script>/)[1])
  for (const [, href] of page.matchAll(/ href="(\/[^"#?]*)/g)) if (!existsSync(join(out, extname(href) ? href : fileOf(href)))) broken.add(`${at} links to ${href}, which does not exist`)
}
wrong.push(...broken)
if (/—/.test(places.map((x) => x.title + x.about).join())) wrong.push("a description contains an em dash")
if (wrong.length) { console.error(wrong.map((w) => `✗ ${w}`).join("\n")); process.exit(1) }
console.log(`✓ ${basename(out)}: ${walk(out).length} files, ${places.length} prerendered pages${listed ? "" : ", hidden from search engines until there is a domain"}`)
