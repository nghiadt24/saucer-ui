import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { ChatDemo } from "./chat"
import { CustomersDemo } from "./customers"
import { HomePage } from "./home"
import { DashboardDemo } from "./dashboard"
import { DocsPage } from "./docs/docs"
import { ImagesDemo } from "./images"
import { NotFound } from "./not-found"
import { ProjectsDemo } from "./projects"
import type { Place } from "./seo"
import { SettingsDemo } from "./settings"
import { SignInDemo } from "./sign-in"
import { ThemingPage } from "./theming/theming"
import { TryPage } from "./try/try"

const trees = { "404": () => <NotFound />, home: () => <HomePage />, theming: () => <ThemingPage />, try: () => <TryPage />, projects: () => <ProjectsDemo />, customers: () => <CustomersDemo />, chat: () => <ChatDemo />, images: () => <ImagesDemo />, settings: () => <SettingsDemo />, dashboard: () => <DashboardDemo />, "sign-in": () => <SignInDemo /> }

/** Next.js stops the build when a page reads the clock or makes a random id while it is prerendered. Stop here too, before anyone installs it. */
function still<T>(where: string, job: () => T) {
  const clock = Date.now, id = crypto.randomUUID, dice = Math.random
  const stop = (what: string) => () => { throw new Error(`${where} calls ${what} while rendering. Wait for useInBrowser() first.`) }
  Date.now = stop("Date.now()")
  crypto.randomUUID = stop("crypto.randomUUID()")
  Math.random = stop("Math.random()")
  try { return job() } finally { Date.now = clock; crypto.randomUUID = id; Math.random = dice }
}

/** Build time only: render each page to HTML so search engines and AI tools can read it without running JavaScript. */
export function render(place: Place) {
  const page = place.file === "components" ? <DocsPage place={place.piece} /> : trees[place.file as keyof typeof trees]()
  // React adds preload links for both the day and the night photo. Drop them, since each visitor sees only one.
  return still(place.path, () => renderToString(<StrictMode>{page}</StrictMode>)).replace(/<link rel="preload"[^>]*>/g, "")
}
export { catalog } from "./catalog"
export { pages } from "./docs/pages"
export { docs } from "./docs/markdown"
export { screenGuides, screens } from "./docs/screens"
export { questions as homeQuestions } from "./home"
export { ask, firstAsk } from "./prompts"
export { skill, skillAbout } from "./skill"
export * from "./seo"
