import { useState } from "react"
import { matches } from "@/components/search-filter/match"
import { SearchFilter } from "@/components/search-filter/search-filter"

const filters = [
  { id: "type", name: "Type", options: [{ id: "photo", name: "Photos" }, { id: "film", name: "Films" }] },
  { id: "owner", name: "Owner", options: [{ id: "mai", name: "Mai" }, { id: "jonas", name: "Jonas" }] },
]
const files = [
  { name: "Blossom, morning", tags: ["photo", "mai"] },
  { name: "Bottle on stone", tags: ["photo", "jonas"] },
  { name: "Fair teaser", tags: ["film", "mai"] },
]

export default function Example() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const found = files.filter((f) => matches(f.name, f.tags, query, selected, filters))
  return (
    <div className="flex min-h-64 w-full flex-col gap-4">
      <SearchFilter label="Find a file" query={query} onQueryChange={setQuery} filters={filters} selected={selected} onSelectedChange={setSelected} count={found.length} />
      <ul className="divide-y">{found.map((f) => <li key={f.name} className="py-3">{f.name}</li>)}</ul>
      {!found.length && <p className="text-muted-foreground">No files match. Remove a filter or try another word.</p>}
    </div>
  )
}
