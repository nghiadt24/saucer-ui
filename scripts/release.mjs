// The public registry, @saucer: every component, the example screen and whatever they need.
import { p, read } from "./lib.mjs"
import { build } from "./registry.mjs"

/** Components use hooks or Base UI, so Next.js has to know they run in the browser. */
const client = (text) => (/^"use client"/.test(text) ? text : `"use client"\n\n${text}`)

const schema = "https://ui.shadcn.com/schema/registry-item.json"
const filesOf = (item) => item.files && { files: item.files.map((f) => ({ ...f, content: client(read(p(f.path))) })) }

export function release({ catalog, pages, origin }) {
  // Needs are written as full addresses, so an install works before the project has registered @saucer.
  const link = (need) => (need.startsWith("@saucer/") ? `${origin}/r/${need.slice(8)}.json` : need)
  const items = build({ catalog, pages }).map((item) => {
    const { docs, ...rest } = item
    const about = item.type === "registry:component" ? `${origin}/components/${item.name}` : docs && `${docs} Guide: ${origin}/screens/${item.name}.md`
    return {
      ...rest,
      ...(about && { docs: about }),
      ...(item.registryDependencies && { registryDependencies: item.registryDependencies.map(link) }),
      ...filesOf(item),
    }
  })
  const files = Object.fromEntries(items.map((i) => [i.name, { $schema: schema, ...i }]))
  // The index carries no code. This is the shape shadcn reads to search and list.
  files.registry = { $schema: "https://ui.shadcn.com/schema/registry.json", name: "saucer", homepage: origin, items: items.map(({ files: list, ...i }) => ({ ...i, ...(list && { files: list.map(({ content: _, ...f }) => f) }) })) }
  return files
}
