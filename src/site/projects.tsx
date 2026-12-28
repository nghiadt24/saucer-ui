import { ArrowLeft } from "lucide-react"
import { ProjectsPage } from "@/blocks/projects-screen/projects-page"
import { demoProjects } from "@/blocks/projects-screen/use-demo-projects"
import { cn } from "@/lib/utils"
import { home, link, Look } from "./chrome"
import { photos as c } from "./photos"

/** The installed block ships no photos, so this page adds the home page photos to the sample data. */
const covers: Record<string, string[]> = {
  1: [c.blossom, c.fair, c.room],
  2: [c.bottles, c.room, c.blossom],
  3: [c.cups, c.blossom],
  4: [c.room, c.bottles],
  5: [c.fair, c.cups, c.bottles],
  6: [c.cups, c.bottles],
}
const start = demoProjects.map((p) => ({ ...p, covers: covers[p.id] }))

export const ProjectsDemo = () => (
  <>
    <header className="bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <a href={home} className={cn(link, "flex items-center gap-2")}><ArrowLeft aria-hidden className="size-4" />Back to Saucer</a>
        <Look />
      </div>
    </header>
    <main><ProjectsPage start={start} /></main>
  </>
)
