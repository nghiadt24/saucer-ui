import { readFileSync } from "node:fs"

/** Every page of the website and the file that starts it. They all share the root index.html, so a new page is one line here. */
export const shells: Record<string, string> = {
  home: "main.tsx",
  projects: "projects.main.tsx",
  customers: "customers.main.tsx",
  chat: "chat.main.tsx",
  images: "images.main.tsx",
  settings: "settings.main.tsx",
  dashboard: "dashboard.main.tsx",
  "sign-in": "sign-in.main.tsx",
  components: "docs/main.tsx",
  theming: "theming/main.tsx",
  try: "try/main.tsx",
  "404": "not-found.main.tsx",
}

const look = `const saved = localStorage.getItem("saucer-look")
      document.documentElement.classList.toggle("dark", saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches)`
// Hide what is about to rise until the animation starts, so it does not flash.
const arrive = `
      if (matchMedia("(prefers-reduced-motion: no-preference)").matches) document.documentElement.classList.add("arriving")`

/** The HTML of one page. `pnpm build:site` writes the real title and description from seo.ts over these. */
export function shell(name: string, template: string) {
  return readFileSync(template, "utf8")
    .replace(/<title>.*<\/title>/, () => `<link rel="icon" href="/src/site/icon.svg" type="image/svg+xml" />
    <title>Saucer UI, ${name}</title>
    <meta name="description" content="" />
    <script>
      ${look}${name === "home" ? arrive : ""}
    </script>`)
    .replace("/src/preview/main.tsx", `/src/site/${shells[name]}`)
}
