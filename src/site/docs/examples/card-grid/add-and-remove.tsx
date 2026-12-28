import { useState } from "react"
import { Button } from "@/components/button/button"
import { CardGrid } from "@/components/card-grid/card-grid"

const names = ["Spring launch", "Product photos", "Flat tour", "Price list", "Summer fair", "Tableware"]

export default function Example() {
  const [items, setItems] = useState(names.slice(0, 3).map((name) => ({ id: name, name })))
  const next = names.find((name) => !items.some((i) => i.id === name))
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex gap-2">
        <Button disabled={!next} onClick={() => next && setItems([{ id: next, name: next }, ...items])}>Add one</Button>
        <Button onClick={() => setItems([...items].reverse())}>Reverse</Button>
      </div>
      <CardGrid items={items} label="Projects" empty={<p className="text-muted-foreground">Nothing here yet.</p>}>
        {(item) => (
          <div className="flex items-center justify-between gap-2 rounded-field border bg-card p-4 shadow-1">
            <span className="font-medium">{item.name}</span>
            <Button aria-label={`Remove ${item.name}`} onClick={() => setItems(items.filter((i) => i.id !== item.id))}>Remove</Button>
          </div>
        )}
      </CardGrid>
    </div>
  )
}
