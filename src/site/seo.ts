import { catalog } from "./catalog"
import { pages } from "./docs/pages"

/** Base address of the site. Change only this line when the domain changes. */
export const origin = "https://saucer-ashen.vercel.app"
/** A temporary address should not be indexed by search engines, so there are no old addresses to clean up later. */
export const listed = !origin.endsWith(".vercel.app")
export const brand = "Saucer UI"
/** Command that registers the registry, typed once per project. */
export const register = `npx shadcn@latest registry add "@saucer=${origin}/r/{name}.json"`

/** `file` is the HTML shell used to build the page. `hidden` keeps a page out of search engines. */
export type Place = { path: string; file: string; title: string; about: string; piece?: string; hidden?: boolean }

const lead = (id: string) => (id === "start" ? "" : pages[id].lead)

export const places: Place[] = [
  { path: "/", file: "home", title: `${brand}: React components for Tailwind and shadcn`, about: `${catalog.length} React components for Tailwind CSS and shadcn, drawn as one set. Made for Claude Code, Codex, Cursor and Antigravity to add and fit to your project.` },
  { path: "/components", file: "components", title: `React components for shadcn and Tailwind | ${brand}`, about: `Live previews, code, props and keyboard notes for ${catalog.length} React components. Copy the source into your project with the shadcn CLI.` },
  ...catalog.map((c): Place => ({
    path: `/components/${c.id}`, file: "components", piece: c.id,
    title: `React ${c.name.toLowerCase()} for shadcn and Tailwind | ${brand}`,
    about: `${lead(c.id)} Live preview, code, props and keyboard notes.`,
  })),
  { path: "/try", file: "try", title: `Try React components in your browser | ${brand}`, about: "Build a working screen from free React components, right in the browser. Turn pieces on and off, use them, then install the ones you like with one shadcn command." },
  { path: "/theming", file: "theming", title: `shadcn theme generator for light and dark | ${brand}`, about: "Paste a brand colour and see it on real React components in light and dark. Contrast is kept readable. Copy the CSS variables into any shadcn project." },
  // A sample screen with almost no text to read, so search engines do not get it.
  { path: "/projects", file: "projects", hidden: true, title: `React projects screen, live example | ${brand}`, about: `A working projects page built from ${brand} components. Try search, trash and undo on sample data, plus the loading and error states.` },
  { path: "/404", file: "404", hidden: true, title: `Page not found | ${brand}`, about: "There is no page at this address. Go to the components or back to the home page." },
]

export const placeOf = (piece?: string) => places.find((p) => (piece ? p.piece === piece : p.path === "/components"))!
