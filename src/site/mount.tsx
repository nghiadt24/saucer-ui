import { StrictMode, type ReactNode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

/** Online, the HTML already holds the content, so only hydrate it. Locally, render from scratch. */
export function mount(page: ReactNode) {
  const root = document.getElementById("root")!
  const tree = <StrictMode>{page}</StrictMode>
  if (root.hasChildNodes()) hydrateRoot(root, tree)
  else createRoot(root).render(tree)
}
