import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { shell, shells } from "./src/site/shell.ts"

const root = fileURLToPath(new URL(".", import.meta.url))
const template = `${root}index.html`
const names = Object.keys(shells)
const file = (name: string) => `${root}${name}.html`

/** Website pages have no HTML file of their own, they are made from index.html. Addresses are the same locally as online: /theming, /components/button. */
const pages: Plugin = {
  name: "pages",
  enforce: "pre",
  resolveId: (id) => (names.some((name) => file(name) === id) ? id : undefined),
  load(id) {
    const name = names.find((n) => file(n) === id)
    if (!name) return
    this.addWatchFile(template)
    return shell(name, template)
  },
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const name = req.url?.match(/^\/([\w-]+)(?:\.html|\/[\w-]+)?(?=[?#]|$)/)?.[1]
      if (!name || !Object.hasOwn(shells, name)) return next()
      try {
        const html = await server.transformIndexHtml(`/${name}.html`, shell(name, template), req.originalUrl)
        res.setHeader("Content-Type", "text/html")
        res.end(html)
      } catch (error) { next(error) }
    })
  },
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), pages],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // index.html itself is the preview page, so it only exists locally.
  build: { rollupOptions: { input: [...(mode === "site" ? [] : [template]), ...names.map(file)] } },
  optimizeDeps: { entries: ["index.html", "src/site/**/*main.tsx"] },
  server: { port: 5199, strictPort: true },
}))
