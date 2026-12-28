import { FolderPlus, LayoutTemplate, SearchX, Trash2, Upload, Users, X } from "lucide-react"
import { useState, type ComponentType } from "react"
import { ProjectCard } from "@/components/project-card/project-card"
import { cn } from "@/lib/utils"
import { covers } from "@/preview/covers"
import type { EmptyStateProps } from "./empty-state"

const nothing = () => {}
const start = { title: "No projects yet", note: "Create your first project, or bring in images you have." }
const begin = (pick: (id: string) => void, busy?: string) => [
  { id: "create", name: "Create project", icon: <FolderPlus />, onSelect: () => pick("create"), busy: busy === "create" },
  { id: "upload", name: "Upload images", icon: <Upload />, onSelect: () => pick("upload"), busy: busy === "upload" },
]

export const states: { name: string; props: EmptyStateProps }[] = [
  { name: "Nothing found", props: { title: "No projects match “autumn campaign”", note: "Try a shorter word, or clear the filters.", icon: <SearchX />, actions: [{ id: "clear", name: "Clear filters", icon: <X />, onSelect: nothing }] } },
  { name: "Nothing to do", props: { title: "Nobody has shared a project with you", note: "Shared projects will show up here.", icon: <Users /> } },
  { name: "Creating", props: { ...start, actions: begin(nothing, "create") } },
  // "Đà Nẵng" is here to show how accented letters sit in a wrapped title.
  { name: "Long text, three actions", props: { title: "The folder for the year-end client summit in Đà Nẵng is still empty", note: "Create a new project right in this folder, upload images you have, or start from a template with layout and text ready.", actions: [...begin(nothing), { id: "template", name: "Use a template", icon: <LayoutTemplate />, onSelect: nothing }] } },
]

/** Creating moves the empty state away and shows the first project. Deleting it brings the empty state back. */
export function Live({ component: Component }: { component: ComponentType<EmptyStateProps> }) {
  const [phase, setPhase] = useState<"empty" | "busy" | "leaving" | "full" | "clearing">("empty")
  const [via, setVia] = useState("create")
  const pick = (id: string) => {
    setVia(id)
    setPhase("busy")
    setTimeout(() => setPhase("leaving"), 700)
  }
  const leaving = phase === "leaving" || phase === "clearing"
  const full = phase === "full" || phase === "clearing"
  return (
    <div className="grid min-h-120 content-center overflow-x-clip">
      <div
        key={full ? "full" : "empty"}
        inert={leaving}
        onTransitionEnd={(e) => e.target === e.currentTarget && leaving && setPhase(full ? "empty" : "full")}
        className={cn("transition duration-400 ease-pop motion-reduce:duration-1", leaving && "scale-95 opacity-0 duration-180", full && "starting:scale-80 starting:opacity-0")}
      >
        {full ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <ProjectCard name="Untitled project" note="Just created" covers={via === "upload" ? [covers.hills, covers.poster, covers.room] : []} actions={[{ id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Delete it to see the empty state again.", onSelect: () => setPhase("clearing") }]} />
          </div>
        ) : (
          <Component {...start} actions={begin(pick, phase === "busy" || phase === "leaving" ? via : undefined)} />
        )}
      </div>
    </div>
  )
}
