import { SearchX, X } from "lucide-react"
import { useState, type ComponentType } from "react"
import { CardGrid } from "@/components/card-grid/card-grid"
import { EmptyState } from "@/components/empty-state/empty-state"
import { ProjectCard } from "@/components/project-card/project-card"
import { covers as c } from "@/preview/covers"
import { matches } from "./match"
import type { FilterGroup, SearchFilterProps } from "./search-filter"

type Search = ComponentType<SearchFilterProps>
const nothing = () => {}
const off = { onQueryChange: nothing, onSelectedChange: nothing }

const filters: FilterGroup[] = [
  { id: "type", name: "Type", options: [{ id: "photo", name: "Photos" }, { id: "film", name: "Films" }, { id: "page", name: "Pages" }] },
  { id: "edited", name: "Last edited", options: [{ id: "week", name: "This week" }, { id: "month", name: "This month" }] },
]
// Two names carry accents so that search without accents is tested against real ones.
const projects = [
  { id: "1", name: "Crème brûlée ad", note: "Edited today", covers: [c.hills, c.poster, c.room], has: ["film", "week", "month"] },
  { id: "2", name: "Product photos", note: "Edited yesterday", covers: [c.bottles, c.room, c.hills], has: ["photo", "week", "month"] },
  { id: "3", name: "New pricing page", note: "Edited last week", covers: [c.pricing, c.hills], has: ["page", "month"] },
  { id: "4", name: "Model apartment", note: "Edited last week", covers: [c.room], has: ["photo", "month"] },
  { id: "5", name: "Đà Nẵng client summit", note: "Edited last month", covers: [c.poster, c.pricing], has: ["film"] },
  { id: "6", name: "Monthly newsletter", note: "Edited last month", covers: [c.pricing, c.bottles], has: ["page"] },
]

/** A second use: a list of people, with more groups and more options. */
const people: FilterGroup[] = [
  { id: "role", name: "Role", options: [{ id: "owner", name: "Team owner" }, { id: "editor", name: "Can edit" }, { id: "viewer", name: "View only" }] },
  { id: "status", name: "Status", options: [{ id: "invited", name: "Invited" }, { id: "active", name: "Active" }, { id: "left", name: "Left the team" }] },
  { id: "office", name: "Office", options: [{ id: "ldn", name: "London" }, { id: "lis", name: "Lisbon" }, { id: "aus", name: "Austin" }] },
]

export const states: { name: string; props: SearchFilterProps }[] = [
  { name: "At rest", props: { label: "Search projects", query: "", filters, selected: [], ...off } },
  { name: "Searching and filtering", props: { label: "Search projects", query: "crème", filters, selected: ["film", "week"], count: 1, ...off } },
  { name: "A list of people, many filters", props: { label: "Search team members", query: "", filters: people, selected: ["editor", "active", "ldn", "lis"], count: 12, ...off } },
]

export function Live({ component: Component }: { component: Search }) {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const found = projects.filter((p) => matches(p.name, p.has, query, selected, filters))
  const clear = () => { setQuery(""); setSelected([]) }
  return (
    <div className="flex min-h-240 flex-col gap-4">
      <Component label="Search projects" query={query} onQueryChange={setQuery} filters={filters} selected={selected} onSelectedChange={setSelected} count={found.length} />
      <CardGrid items={found} label="Projects" empty={<EmptyState title="No projects match" note="Try a shorter word, or clear the filters." icon={<SearchX />} actions={[{ id: "clear", name: "Clear everything", icon: <X />, onSelect: clear }]} />}>
        {(p) => <ProjectCard name={p.name} note={p.note} covers={p.covers} actions={[{ id: "trash", name: "Move to trash", icon: <X />, onSelect: nothing }]} />}
      </CardGrid>
    </div>
  )
}
