import { RotateCcw, Trash2, Zap } from "lucide-react"
import { useEffect, useState, type ComponentType } from "react"
import { Button } from "@/components/button/button"
import { CardGrid } from "@/components/card-grid/card-grid"
import { ProjectCard } from "@/components/project-card/project-card"
import { Select } from "@/components/select/select"
import { covers as c } from "@/preview/covers"
import type { LoadingProps } from "./loading"

const actions = [{ id: "delete", name: "Delete", icon: <Trash2 />, onSelect: () => {} }]
const projects = [
  { id: "1", name: "Spring launch", note: "Edited today", covers: [c.hills, c.poster, c.room] },
  { id: "2", name: "Product photos", note: "Edited yesterday", covers: [c.bottles, c.room, c.hills] },
  { id: "3", name: "New pricing page", note: "Edited last week", covers: [c.pricing, c.hills] },
  { id: "4", name: "Model apartment", note: "Edited last week", covers: [c.room] },
]
const people = [
  { name: "Amy Parker", note: "Team owner", face: c.hills },
  { name: "Sam Ortiz", note: "Can edit", face: c.poster },
  { name: "Alexandra Montgomery", note: "Can edit", face: c.room },
  { name: "Jo Bell", note: "View only", face: c.bottles },
]
const grid = (
  <CardGrid items={projects} label="Projects">{(p) => <ProjectCard {...p} actions={actions} />}</CardGrid>
)
const list = (
  <div className="rounded-tray border bg-muted p-1">
    <ul aria-label="People in the team" className="rounded-field bg-card p-1 text-card-foreground shadow-1">
      {people.map((p) => (
        <li key={p.name} className="flex h-15 items-center gap-3 px-3">
          <img src={p.face} alt="" className="size-10 rounded-control object-cover" />
          <span className="min-w-0"><span className="block truncate font-semibold">{p.name}</span><span className="block truncate text-sm text-muted-foreground">{p.note}</span></span>
        </li>
      ))}
    </ul>
  </div>
)

export const states: { name: string; props: LoadingProps }[] = [
  { name: "List of people", props: { loading: true, label: "Loading team members", shape: "row", count: 4, children: list } },
  { name: "Single-image cards", props: { loading: true, label: "Loading images", shape: "photo", count: 2, children: null } },
]

export function Live({ component: Component }: { component: ComponentType<LoadingProps> }) {
  const [kind, setKind] = useState("grid")
  const [run, setRun] = useState({ round: 0, ms: 3500 })
  return (
    <div className="flex min-h-160 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select label="Content" value={kind} onValueChange={setKind} options={[{ id: "grid", name: "Card grid" }, { id: "card", name: "One card" }, { id: "list", name: "List" }]} />
        <div className="flex gap-2 [&_svg]:size-4.5">
          <Button onClick={() => setRun({ round: run.round + 1, ms: 3500 })}><RotateCcw />Reload</Button>
          <Button onClick={() => setRun({ round: run.round + 1, ms: 100 })}><Zap />Load fast</Button>
        </div>
      </div>
      <Trial key={`${kind}-${run.round}`} component={Component} kind={kind} ms={run.ms} />
    </div>
  )
}

/** Pretends to load. A fast load ends before the placeholder shows. */
function Trial({ component: Component, kind, ms }: { component: ComponentType<LoadingProps>; kind: string; ms: number }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(timer)
  }, [ms])
  if (kind === "list") return <Component loading={loading} label="Loading team members" shape="row" count={4}>{list}</Component>
  if (kind === "card") return <div className="max-w-80"><Component loading={loading} label="Loading projects" shape="stack" count={1}><ProjectCard {...projects[0]} actions={actions} /></Component></div>
  return <Component loading={loading} label="Loading projects" shape="stack" count={4}>{grid}</Component>
}
