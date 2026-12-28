import { ProjectsPage } from "@/blocks/projects-screen/projects-page"
import { demoProjects } from "@/blocks/projects-screen/use-demo-projects"
import { DemoBar } from "./demo-bar"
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
    <DemoBar current="/projects" />
    <main><ProjectsPage start={start} /></main>
  </>
)
