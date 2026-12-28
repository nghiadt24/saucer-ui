import { useEffect, useRef, useState } from "react"
import { Toaster, useToast } from "@/components/toast/toast"
import type { Project } from "@/blocks/projects-screen/project"
import { ProjectsScreen } from "@/blocks/projects-screen/projects-screen"
import { useDemoProjects } from "@/blocks/projects-screen/use-demo-projects"
import { covers as c } from "@/preview/covers"

const days = (count: number) => Date.now() - count * 864e5
const sample: Project[] = [
  { id: "1", name: "Spring launch", editedAt: days(0.01), covers: [c.hills, c.poster, c.room], place: "mine", kind: "video" },
  { id: "2", name: "Product photos", editedAt: days(1), covers: [c.bottles, c.room, c.hills], place: "mine", kind: "image" },
  { id: "3", name: "New pricing page", editedAt: days(8), covers: [c.pricing, c.hills], place: "mine", kind: "page" },
  { id: "4", name: "Éclair crème ad", editedAt: days(9), covers: [c.room], place: "mine", kind: "image" },
  { id: "5", name: "Planning the year-end customer conference in Đà Nẵng", editedAt: days(40), covers: [c.poster, c.pricing, c.bottles], place: "mine", kind: "video" },
  { id: "6", name: "Coffee shop identity", editedAt: days(3), covers: [c.bottles, c.poster], place: "shared", kind: "image", sharedBy: "Ana" },
  { id: "7", name: "Monthly newsletter", editedAt: days(12), covers: [c.pricing, c.room, c.hills], place: "shared", kind: "page", sharedBy: "Leo" },
]

export const title = "Projects screen"
/** Each option is a situation the screen opens in. Offline: every action fails the first time and works on retry. */
export const options = [{ key: "full", name: "Has projects" }, { key: "empty", name: "First visit" }, { key: "loading", name: "Loading" }, { key: "offline", name: "Offline" }]

export default function Screen({ option }: { option: string }) {
  return <Toaster><Projects option={option} /></Toaster>
}

function Projects({ option }: { option: string }) {
  const toast = useToast()
  const { setProjects, ...demo } = useDemoProjects(option === "full" ? sample : [])
  const [status, setStatus] = useState<"ready" | "loading" | "failed">(option === "loading" ? "loading" : option === "offline" ? "failed" : "ready")
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => {
      setProjects((now) => [...now, ...sample])
      setStatus("ready")
    }, option === "loading" ? 3000 : 1200)
    return () => clearTimeout(timer)
  }, [status, option, setProjects])

  const tried = useRef(new Set<string>())
  const shaky = <A extends unknown[]>(id: string, job: (...args: A) => unknown) => async (...args: A) => {
    if (option === "offline" && !tried.current.has(id)) {
      tried.current.add(id)
      throw new Error("offline")
    }
    await job(...args)
  }
  return (
    <div data-state="Projects screen">
      <ProjectsScreen
        projects={demo.projects} status={status} onRetry={() => setStatus("loading")} onOpen={(p) => toast({ title: `${p.name} opened` })}
        onCreate={shaky("create", demo.onCreate)} onUpload={shaky("upload", demo.onUpload)} onRename={shaky("rename", demo.onRename)} onDuplicate={shaky("duplicate", demo.onDuplicate)}
        onTrash={shaky("trash", demo.onTrash)} onRestore={shaky("restore", demo.onRestore)} onDelete={shaky("delete", demo.onDelete)} onLeave={shaky("leave", demo.onLeave)}
      />
    </div>
  )
}
