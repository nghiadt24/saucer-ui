import { Copy, FolderInput, Pencil, Share2, Trash2 } from "lucide-react"
import { useState } from "react"
import { Toaster, useToast } from "@/components/toast/toast"
import { Reveal } from "@/lib/reveal"
import { ActionMenu, type ActionMenuProps, type MenuAction } from "./action-menu"

const nothing = () => {}
const warning = "Every file inside goes too and can't be recovered."
const all: MenuAction[] = [
  { id: "edit", name: "Edit", icon: <Pencil />, onSelect: nothing },
  { id: "duplicate", name: "Duplicate", icon: <Copy />, onSelect: nothing },
  { id: "share", name: "Share", icon: <Share2 />, onSelect: nothing },
  { id: "move", name: "Move to folder", icon: <FolderInput />, onSelect: nothing },
  { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning, onSelect: nothing },
]

export const states: { name: string; props: ActionMenuProps }[] = [
  { name: "Three actions only", props: { label: "Price list", actions: all.filter((a) => ["edit", "duplicate", "delete"].includes(a.id)) } },
  // Accented place name, to check that diacritics are not clipped when the text wraps.
  { name: "Long name", props: { label: "Year-end customer conference planning in Đà Nẵng", actions: all } },
  { name: "One action locked", props: { label: "Monthly news", actions: all.map((a) => (a.id === "move" ? { ...a, disabled: true } : a)) } },
]

export function Live() {
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  return (
    <div ref={setFrame} className="relative h-120 rounded-field border p-2 contain-layout">
      {frame && <Toaster container={frame}><Projects /></Toaster>}
    </div>
  )
}

const start = [
  { id: "1", name: "Spring launch", note: "Edited today" },
  { id: "2", name: "Product photos", note: "Edited yesterday" },
  { id: "3", name: "New pricing page", note: "Edited last week" },
]

function Projects() {
  const toast = useToast()
  const [rows, setRows] = useState(start.map((r) => ({ ...r, here: true })))

  const act = (action: MenuAction, row: (typeof rows)[number]) => {
    if (action.id === "duplicate") {
      const id = crypto.randomUUID()
      setRows((now) => now.flatMap((r) => (r.id === row.id ? [r, { ...r, id, name: `${row.name}, copy`, note: "Just created" }] : [r])))
      return toast({ title: "Duplicated" })
    }
    if (action.id !== "delete") return toast({ title: `Chose ${action.name}` })
    setRows((now) => now.map((r) => (r.id === row.id ? { ...r, here: false } : r)))
    toast({ title: `Deleted ${row.name}` })
  }

  return (
    <ul>
      {rows.map((row) => (
        <li key={row.id} inert={!row.here}>
          <Reveal open={row.here}>
            <div className="flex items-center gap-3 rounded-control py-2 pr-1 pl-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{row.name}</span>
                <span className="text-sm text-muted-foreground">{row.note}</span>
              </span>
              <ActionMenu label={row.name} actions={all.map((a) => ({ ...a, onSelect: () => act(a, row) }))} />
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  )
}
