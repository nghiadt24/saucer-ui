import { useState } from "react"
import type { Project } from "./project"

const days = (count: number) => Date.now() - count * 864e5
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export const demoProjects: Project[] = [
  { id: "1", name: "Spring launch", editedAt: days(0.01), place: "mine", kind: "video" },
  { id: "2", name: "Product photos", editedAt: days(1), place: "mine", kind: "image" },
  { id: "3", name: "Tableware shoot", editedAt: days(8), place: "mine", kind: "image" },
  { id: "4", name: "Show flat", editedAt: days(9), place: "mine", kind: "image" },
  { id: "5", name: "Stalls, posters and tickets for the summer fair", editedAt: days(40), place: "mine", kind: "page" },
  { id: "6", name: "Coffee bar identity", editedAt: days(3), place: "shared", kind: "image", sharedBy: "Ana" },
  { id: "7", name: "Monthly newsletter", editedAt: days(12), place: "shared", kind: "page", sharedBy: "Leo" },
]

/** Keeps projects in memory so the screen works right after installing. Replace each function with a call to your API. */
export function useDemoProjects(start: Project[] = demoProjects) {
  const [projects, setProjects] = useState(start)
  const add = (project: Omit<Project, "id" | "editedAt" | "place">) =>
    setProjects((now) => [...now, { ...project, id: crypto.randomUUID(), editedAt: Date.now(), place: "mine" }])
  const patch = (id: string, change: Partial<Project>) => setProjects((now) => now.map((p) => (p.id === id ? { ...p, ...change } : p)))
  const drop = (id: string) => setProjects((now) => now.filter((p) => p.id !== id))

  return {
    projects,
    setProjects,
    onCreate: async (name: string) => {
      await wait(600)
      add({ name })
    },
    onUpload: async (files: File[]) => {
      await wait(900)
      add({ name: files[0].name.replace(/\.\w+$/, ""), kind: "image", covers: files.slice(0, 3).map((f) => URL.createObjectURL(f)) })
    },
    onRename: (p: Project, name: string) => patch(p.id, { name }),
    onDuplicate: (p: Project, name: string) => add({ name, kind: p.kind, covers: p.covers }),
    onTrash: (p: Project) => patch(p.id, { place: "trash" }),
    onRestore: (p: Project) => patch(p.id, { place: "mine" }),
    onDelete: (p: Project) => drop(p.id),
    onLeave: (p: Project) => drop(p.id),
  }
}
