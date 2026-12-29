import { catalog } from "../catalog"
import { brand, origin, placeOf, register } from "../seo"
import { pages } from "./pages"

const sources = import.meta.glob<string>("./examples/*/*.tsx", { eager: true, query: "?raw", import: "default" })
const list = (title: string, items?: string[]) => (items ? `## ${title}\n\n${items.map((i) => `- ${i}`).join("\n")}\n\n` : "")
const cell = (text: string) => text.replaceAll("|", "\\|")

/** Plain text version of each docs page, for coding tools. Built from the same source as the real page. */
export function docs(): Record<string, string> {
  return Object.fromEntries(catalog.map((c) => {
    const page = pages[c.id]
    const code = page.examples.map((e) => `### ${e.title}\n\n${e.note ? `${e.note}\n\n` : ""}\`\`\`tsx\n${sources[`./examples/${c.id}/${e.file}.tsx`].trim()}\n\`\`\`\n\n`).join("")
    const props = page.props.map((p) => `### ${p.title}\n\n${p.note ? `${p.note}\n\n` : ""}| Prop | Type | Default | About |\n| --- | --- | --- | --- |\n${p.list.map((i) => `| ${i.name}${i.must ? " (required)" : ""} | \`${cell(i.type)}\` | ${i.start ? `\`${cell(i.start)}\`` : ""} | ${cell(i.about)} |`).join("\n")}\n\n`).join("")
    return [c.id, `# ${c.name}, ${brand}\n\n${page.lead}\n\nPage: ${origin}${placeOf(c.id).path}\n\n## Install\n\n\`\`\`bash\n${register}\nnpx shadcn@latest add @saucer/${c.id}\n\`\`\`\n\nThe first line is needed once per project. If the project has an older \`lib/words.tsx\`, it also needs the new entries from ${origin}/r/words.json, or the component may not build.\n\n## Examples\n\n${code}${list("Good fit", page.use)}${list("Pick something else when", page.avoid)}${list("Worth knowing", page.good)}${list("Keyboard", page.keys?.map(([k, what]) => `${k}: ${what}`))}## Props\n\n${props}`.trim() + "\n"]
  }))
}
