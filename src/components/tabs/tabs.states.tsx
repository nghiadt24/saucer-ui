import type { ComponentType } from "react"
import type { TabItem, TabsProps } from "./tabs"

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <ul className="flex flex-col gap-3">
      {rows.map(([name, note]) => (
        <li key={name} className="flex items-baseline justify-between gap-4">
          <span className="min-w-0 truncate">{name}</span>
          <span className="shrink-0 text-sm text-muted-foreground">{note}</span>
        </li>
      ))}
    </ul>
  )
}

const work: TabItem[] = [
  { id: "tasks", name: "Tasks", count: 4, content: <Rows rows={[["Pick the home page colour", "Today"], ["Write the pricing copy", "Tuesday"], ["Send files to the printer", "Thursday"], ["Test on an old phone", "Next week"]]} /> },
  { id: "files", name: "Files", count: 2, content: <Rows rows={[["home-page-draft.fig", "18 MB"], ["meeting-notes.docx", "240 KB"]]} /> },
  { id: "members", name: "Members", count: 3, content: <Rows rows={[["Amy Parker", "Owner"], ["Sam Ortiz", "Can edit"], ["Jo Bell", "View only"]]} /> },
  { id: "settings", name: "Settings", content: <p className="text-pretty">This project is private. Only members can open its link.</p> },
]
const months = Array.from({ length: 10 }, (_, i) => ({ id: `${i + 1}`, name: `Month ${i + 1}`, content: <p>Revenue for month {i + 1}.</p> }))

const looks = [
  { variant: "track", name: "track" },
  { variant: "line", name: "line" },
  { variant: "sheet", name: "sheet" },
] as const
const locked = work.map((i) => (i.id === "members" ? { ...i, disabled: true } : i))

export const states: { name: string; props: TabsProps }[] = [
  ...looks.map(({ variant, name }) => ({ name: `Many items, ${name}`, props: { variant, label: "Months", items: months, defaultValue: "7" } })),
  ...looks.map(({ variant, name }) => ({ name: `With a disabled item, ${name}`, props: { variant, label: "Project", items: locked, defaultValue: "files" } })),
]

export function Live({ component: Component }: { component: ComponentType<TabsProps> }) {
  return (
    <div className="flex flex-col gap-10">
      {looks.map(({ variant }) => <Component key={variant} variant={variant} label="Project" items={work} />)}
    </div>
  )
}
