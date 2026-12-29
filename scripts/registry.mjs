// Reads the components, blocks and tokens and lists what each one needs to be installed.
// release.mjs adds the code and turns this into the files the shadcn CLI downloads.
import { basename, dirname } from "node:path"
import { p, read, rel, walk } from "./lib.mjs"

// Every shadcn theme already has these. Installed components use the colours of the project they land in.
const SHADCN = new Set(["background", "foreground", "card", "card-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "primary", "primary-foreground", "border", "input", "ring", "destructive"])

function tokens() {
  const css = read(p("src/styles/tokens.css"))
  const vars = (selector) => {
    const body = css.match(new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\n\\}`))[1].replace(/\/\*[\s\S]*?\*\//g, "")
    return [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])
  }
  const pick = (selector, own) => Object.fromEntries(vars(selector).filter(([k]) => own !== SHADCN.has(k.replace(/^color-/, ""))))
  return { pick }
}

/** The packages and registry items these files need, read from their imports. */
function needsOf(files) {
  const imports = [...new Set(files.flatMap((f) => [...read(f).matchAll(/from "([^"]+)"/g)].map((m) => m[1])))].sort()
  const own = [...new Set(imports.filter((i) => i.startsWith("@/components/")).map((i) => `@saucer/${basename(dirname(i))}`))]
  const shared = imports.filter((i) => i.startsWith("@/lib/") && i !== "@/lib/utils").map((i) => `@saucer/${basename(i)}`)
  return {
    dependencies: [...new Set(imports.filter((i) => !/^[@.]\/|^\.|^react$/.test(i)).map((i) => i.split("/").slice(0, i.startsWith("@") ? 2 : 1).join("/")))],
    registryDependencies: ["utils", "@saucer/foundation", ...own, ...shared],
  }
}

/** Finished screens built from the components. */
const BLOCKS = [{
  name: "projects-screen",
  title: "Projects screen",
  description: "A projects page with search, filters, sorting, tabs, trash with undo, and loading, empty and error states.",
  docs: "Render <ProjectsPage /> from components/projects-screen/projects-page to see it running on sample data. Then replace useDemoProjects with your own data and API calls.",
}, {
  name: "customers-screen",
  title: "Customers screen",
  description: "A customers page: a sortable, filterable table with a details panel beside it, invoices, payment reminders, add and edit, and loading, empty and error states.",
  docs: "Render <CustomersPage /> from components/customers-screen/customers-page to see it running on sample data. Then replace useDemoCustomers with your own data and API calls. The screen fills the height of its container.",
}, {
  name: "chat-screen",
  title: "AI chat screen",
  description: "An AI chat app: a home page with one big prompt and past chats as cards that show what was made, a full page for each chat, search, rename and delete, drafts that survive switching, and loading, empty, error and out-of-quota states.",
  docs: "Render <ChatPage /> from components/chat-screen/chat-page to see it running on sample data. Then replace useDemoChats with your own data and model calls. The screen fills the height of its container.",
}, {
  name: "image-screen",
  title: "Image maker screen",
  description: "An AI image maker: one panel with shape, count and closeness controls and the prompt with a model picker, beside a wall of results, several runs at once with their own stop, retry for a single failed image, a full view with keyboard browsing, and loading, empty, error and out-of-quota states.",
  docs: "Render <ImagePage /> from components/image-screen/image-page to see it running on sample data. Then replace useDemoImages with your own data and model calls. The screen fills the height of its container.",
}, {
  name: "settings-screen",
  title: "Settings screen",
  description: "A settings and billing page: plans, usage, people and roles, profile, email choices and invoices, with the next bill always beside them. Every change that costs money shows on the bill before it is confirmed. With loading, unpaid, ending and error states.",
  docs: "Render <SettingsPage /> from components/settings-screen/settings-page to see it running on sample data. Then replace useDemoSettings with your own data and API calls. The screen fills the height of its container and never asks for a card number.",
}, {
  name: "dashboard-screen",
  title: "Dashboard screen",
  description: "An overview page: up to four numbers with their past, a line or bar chart, a donut and a list of who comes first, for a period people pick. Each block loads, fails and retries on its own. With loading, empty and error states.",
  docs: "Render <DashboardPage /> from components/dashboard-screen/dashboard-page to see it running on sample numbers. Then replace useDemoDashboard with your own requests. The screen fills the height of its container.",
}, {
  name: "sign-in-screen",
  title: "Sign-in screen",
  description: "Sign in, new accounts, email codes, forgotten passwords and other ways in, beside a picture of your own. Only the page: connect it to any service. With waiting, wrong, expired and offline states.",
  docs: "Render <SignInPage /> from components/sign-in-screen/sign-in-page to see it running. It signs nobody in until you replace useDemoSignIn with requests to your own service. The screen fills the height of its container.",
}]

export function build({ catalog, pages }) {
  const { pick } = tokens()
  const { "font-sans": font, ...theme } = pick("@theme inline", true)
  // Hover colours are mixed from the primary of the receiving project, so ours never come along.
  const raw = (selector) => ({
    ...Object.fromEntries(Object.entries(pick(selector, true)).map(([k, v]) => [`--${k}`, v])),
    "--primary-hover": "color-mix(in oklab, var(--primary) 86%, var(--background))",
    "--destructive-hover": "color-mix(in oklab, var(--destructive) 86%, var(--foreground))",
  })
  const items = [
    {
      name: "foundation",
      type: "registry:item",
      title: "Saucer foundation",
      description: "The extra variables every Saucer component needs. Your own colours are not touched.",
      cssVars: { theme },
      // Goes through css, not cssVars.light: shadcn would add `--x: var(--x)` to @theme and the variable would point at itself.
      css: { ":root": raw(":root"), ".dark": raw("\\.dark"), "@layer base": { "@supports (corner-shape: superellipse(1.3))": { "*": { "corner-shape": "superellipse(1.3)" }, ".rounded-full": { "corner-shape": "round" } } } },
    },
    {
      name: "theme",
      type: "registry:theme",
      title: "Saucer theme",
      description: "The greys, the blue and the typeface from the Saucer site, in light and dark.",
      dependencies: ["@fontsource-variable/hanken-grotesk"],
      cssVars: { theme: { "font-sans": font }, light: pick(":root", false), dark: pick("\\.dark", false) },
      css: { '@import "@fontsource-variable/hanken-grotesk"': {} },
    },
  ]
  // Shared files in src/lib, except utils, which every shadcn project already has.
  const libs = walk(p("src/lib"), (f) => /\.tsx?$/.test(f) && basename(f) !== "utils.ts").sort()
  for (const f of libs) {
    const name = basename(f).replace(/\.tsx?$/, "")
    items.push({ name, type: "registry:lib", title: `Saucer ${name}`, description: "Shared by Saucer components. Installed with them.", files: [{ path: rel(f), type: "registry:lib", target: `lib/${basename(f)}` }] })
  }
  for (const { id, name: title } of [...catalog].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const files = walk(p("src/components", id), (f) => /\.tsx?$/.test(f) && !f.endsWith(".states.tsx")).sort()
    const needs = needsOf(files)
    items.push({
      name: id,
      type: "registry:component",
      title,
      description: pages[id].lead,
      ...needs,
      files: files.map((f) => ({ path: rel(f), type: "registry:component", target: `components/${id}/${basename(f)}` })),
    })
  }
  for (const block of BLOCKS) {
    const files = walk(p("src/blocks", block.name), (f) => /\.tsx?$/.test(f)).sort()
    items.push({ ...block, type: "registry:block", ...needsOf(files), files: files.map((f) => ({ path: rel(f), type: "registry:component", target: `components/${block.name}/${basename(f)}` })) })
  }
  return items
}
