import { fold } from "@/lib/fold"
import type { FilterGroup } from "./search-filter"

/** Every typed word is present, and each active group matches at least one option. */
export function matches(text: string, has: string[], query: string, selected: string[], filters: FilterGroup[]) {
  const body = fold(text)
  if (!fold(query).split(/\s+/).every((word) => body.includes(word))) return false
  return filters.every((group) => {
    const wanted = group.options.filter((o) => selected.includes(o.id))
    return !wanted.length || wanted.some((o) => has.includes(o.id))
  })
}
