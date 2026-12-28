"use client"

import { Toaster, useToast } from "@/components/toast/toast"
import type { Project } from "./project"
import { ProjectsScreen } from "./projects-screen"
import { useDemoProjects } from "./use-demo-projects"

/** Runs right away on sample data. To connect your own, replace `useDemoProjects`. */
export function ProjectsPage({ start }: { start?: Project[] }) {
  return <Toaster><Demo start={start} /></Toaster>
}

function Demo({ start }: { start?: Project[] }) {
  const toast = useToast()
  const { setProjects: _, ...demo } = useDemoProjects(start)
  return <ProjectsScreen {...demo} onOpen={(p) => toast({ title: `${p.name} opened` })} />
}
