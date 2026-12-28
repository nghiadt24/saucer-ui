import { Copy, Pencil, Trash2 } from "lucide-react"
import { useState, type ComponentType } from "react"
import { CardGrid } from "@/components/card-grid/card-grid"
import { Toaster, useToast } from "@/components/toast/toast"
import { covers } from "@/preview/covers"
import type { ProjectCardProps } from "./project-card"

type Card = ComponentType<ProjectCardProps>
const nothing = () => {}
const icons = [["edit", "Edit", <Pencil />], ["duplicate", "Duplicate", <Copy />], ["delete", "Delete", <Trash2 />]] as const
const menu = (pick: (id: string) => void) =>
  icons.map(([id, name, icon]) => ({ id, name, icon, onSelect: () => pick(id), ...(id === "delete" && { danger: true, warning: "Every file inside goes too, and you can't get them back." }) }))
const actions = menu(nothing)

export const states: { name: string; props: ProjectCardProps }[] = [
  { name: "No images", props: { name: "Untitled project", note: "Just created", actions } },
  { name: "Broken image", props: { name: "Monthly newsletter", note: "Edited last week", covers: ["data:image/png;base64,broken"], actions } },
  // "Đà Nẵng" is here to show that accented letters are not clipped when a long line is cut off.
  { name: "Long name, portrait image", props: { name: "Preparing the year-end client summit in Đà Nẵng", note: "Last edited on 14 November 2026 at nine in the evening", covers: [covers.poster], actions } },
  { name: "No extra detail", props: { name: "Model apartment", covers: [covers.room, covers.bottles], actions } },
  { name: "Single image", props: { variant: "single", name: "Product photos", note: "Edited yesterday", covers: [covers.bottles], actions } },
  { name: "Single image, none yet", props: { variant: "single", name: "Untitled project", note: "Just created", actions } },
]

export function Live({ component }: { component: Card }) {
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  return <div ref={setFrame} className="relative min-h-120 contain-layout">{frame && <Toaster container={frame}><Grid component={component} /></Toaster>}</div>
}

const start = [
  { id: "1", name: "Spring launch", note: "Edited today", covers: [covers.hills, covers.poster, covers.room] },
  { id: "2", name: "Product photos", note: "Edited yesterday", covers: [covers.bottles, covers.room, covers.hills] },
  { id: "3", name: "New pricing page", note: "Edited last week", covers: [covers.pricing, covers.hills] },
  { id: "4", name: "Model apartment", note: "Edited last month", covers: [covers.room] },
]

function Grid({ component: Component }: { component: Card }) {
  const toast = useToast()
  const [items, setItems] = useState(start)
  const act = (id: string, item: (typeof start)[number]) => {
    if (id === "edit") return toast({ title: `Edit picked for ${item.name}` })
    if (id === "delete") {
      setItems((now) => now.filter((i) => i.id !== item.id))
      return toast({ title: `Deleted ${item.name}` })
    }
    setItems((now) => now.flatMap((i) => (i.id === item.id ? [i, { ...i, id: crypto.randomUUID(), name: `${i.name}, copy`, note: "Just created" }] : [i])))
    toast({ title: "Duplicated" })
  }
  return (
    <CardGrid items={items} label="Projects">
      {(item) => <Component {...item} actions={menu((id) => act(id, item))} onOpen={() => toast({ title: `Opened ${item.name}` })} />}
    </CardGrid>
  )
}
