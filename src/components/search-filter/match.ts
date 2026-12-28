import type { FilterGroup } from "./search-filter"

/** Drops accents and case, so typing "creme" also finds "Crème". */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/gi, "d").toLowerCase().trim()

/** Every typed word is present, and each active group matches at least one option. */
export function matches(text: string, has: string[], query: string, selected: string[], filters: FilterGroup[]) {
  const body = fold(text)
  if (!fold(query).split(/\s+/).every((word) => body.includes(word))) return false
  return filters.every((group) => {
    const wanted = group.options.filter((o) => selected.includes(o.id))
    return !wanted.length || wanted.some((o) => has.includes(o.id))
  })
}
