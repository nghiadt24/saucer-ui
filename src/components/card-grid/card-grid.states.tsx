import { ArrowDownAZ, Plus, Shuffle, Trash2 } from "lucide-react"
import { useState, type ComponentType } from "react"
import { Button } from "@/components/button/button"
import { EmptyState } from "@/components/empty-state/empty-state"
import { ProjectCard } from "@/components/project-card/project-card"
import { covers } from "@/preview/covers"
import type { CardGridProps } from "./card-grid"

type Item = { id: string; name: string; covers: string[] }
type Grid = ComponentType<CardGridProps<Item>>

const c = covers
const start: Item[] = [
  { id: "1", name: "Spring launch", covers: [c.hills, c.poster, c.room] },
  { id: "2", name: "Product photos", covers: [c.bottles, c.room] },
  { id: "3", name: "New pricing page", covers: [c.pricing, c.hills] },
  { id: "4", name: "Model apartment", covers: [c.room] },
]
const photo = (item: Item) => <ProjectCard variant="single" name={item.name} covers={item.covers} actions={[{ id: "delete", name: "Delete", icon: <Trash2 />, onSelect: () => {} }]} />
/** Cards unlike project cards: text only, with uneven heights. */
const quote = (item: Item) => (
  <button type="button" className="size-full rounded-tray border bg-muted p-1 text-left">
    <span className="block h-full rounded-field bg-card p-4 text-card-foreground shadow-1">{item.name}</span>
  </button>
)

export const states: { name: string; props: CardGridProps<Item> }[] = [
  { name: "One card, not stretched", props: { label: "One card", items: start.slice(0, 1), children: photo } },
  { name: "Text-only cards", props: { label: "Notes", items: [...start.slice(0, 3), { id: "5", name: "Ask the client again about the main colour, print size and final date before sending quote two", covers: [] }], children: quote } },
  { name: "Empty", props: { label: "Empty", items: [], children: photo, empty: <EmptyState title="No projects yet" /> } },
]

export function Live({ component }: { component: ComponentType<never> }) {
  const Component = component as unknown as Grid
  const [items, setItems] = useState(start)
  const [made, setMade] = useState(0)
  const add = () => {
    setMade(made + 1)
    setItems([{ id: crypto.randomUUID(), name: `New project ${made + 1}`, covers: [] }, ...items])
  }
  return (
    <div className="flex min-h-120 flex-col gap-4">
      <div className="flex flex-wrap gap-2 [&_svg]:size-4.5">
        <Button tone="solid" onClick={add}><Plus />Add</Button>
        <Button onClick={() => setItems([...items.slice(1), ...items.slice(0, 1)])}><Shuffle />Shuffle</Button>
        <Button onClick={() => setItems([...items].sort((a, b) => a.name.localeCompare(b.name, "en")))}><ArrowDownAZ />By name</Button>
      </div>
      <Component items={items} label="Projects" empty={<EmptyState title="No projects yet" note="Press Add to bring a card back." />}>
        {(item) => <ProjectCard name={item.name} covers={item.covers} actions={[{ id: "delete", name: "Delete", icon: <Trash2 />, onSelect: () => setItems((now) => now.filter((i) => i.id !== item.id)) }]} />}
      </Component>
    </div>
  )
}
