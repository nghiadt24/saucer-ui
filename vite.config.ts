import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

/** Pages that go online. index.html is the preview page, so it only exists locally. */
const site = ["home.html", "projects.html", "customers.html", "chat.html", "images.html", "components.html", "theming.html", "try.html", "404.html"]

/** Use the same clean addresses locally as online: /theming, /components/button. */
const cleanUrls: Plugin = {
  name: "clean-urls",
  configureServer(server) {
    server.middlewares.use((req, _, next) => {
      const name = req.url?.match(/^\/(components|theming|projects|customers|chat|images|try|404)(?:\/[\w-]+)?(?=[?#]|$)/)?.[1]
      if (name) req.url = `/${name}.html`
      next()
    })
  },
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), cleanUrls],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: { rollupOptions: { input: mode === "site" ? site : ["index.html", ...site] } },
  server: { port: 5199, strictPort: true },
}))
