import { useMemo, useRef, useState, type ReactNode } from "react"
import type { MenuAction } from "@/components/action-menu/action-menu"
import { matches } from "@/components/search-filter/match"
import type { FilterGroup } from "@/components/search-filter/search-filter"
import type { TableColumn } from "@/components/table/table"

export type DataColumn<T> = Omit<TableColumn<T>, "head" | "sorted" | "control"> & {
  /** The value compared when sorting. Leave it out and the column cannot be sorted. */
  sort?: (row: T) => string | number | null | undefined
}

export type DataFilter<T> = FilterGroup & {
  /** The option `id` this row belongs to. */
  of: (row: T) => string
  /** The `id` of the column that carries this filter. */
  column?: string
}

export type BulkAction<T> = {
  id: string
  name: string
  icon: ReactNode
  /** Return a Promise and the table waits. If it rejects, the selection is kept and it can be retried. */
  onSelect: (rows: T[]) => unknown
  /** Ask again before running. */
  danger?: boolean
  /** One sentence on what will be lost. */
  warning?: string
}

export type DataTableProps<T extends { id: string }> = {
  /** Name of the table for screen readers. */
  label: string
  /** Placeholder and name of the search box, such as "Search customers". */
  searchLabel: string
  columns: DataColumn<T>[]
  rows: T[]
  /** Name of a row, used for its checkbox and menu. */
  nameOf: (row: T) => string
  /** Text to search. Leave it out to search by name. */
  textOf?: (row: T) => string
  filters?: DataFilter<T>[]
  /** Actions for the selected rows. Leave it out and there are no checkboxes. */
  bulk?: BulkAction<T>[]
  /** The three dot menu at the end of each row. */
  actionsOf?: (row: T) => MenuAction[]
  pageSize?: number
  loading?: boolean
  /** Shown instead of the whole table when there is no data yet. */
  empty?: ReactNode
  defaultPicked?: string[]
}

type Sort = { id: string; down: boolean } | null

/** Compares text by the device language, and numbers inside text as numbers. */
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

export function useDataTable<T extends { id: string }>({ rows, columns, nameOf, textOf = nameOf, filters = [], pageSize = 10, defaultPicked = [] }: DataTableProps<T>) {
  const [query, setQuery] = useState("")
  const [on, setOn] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>(null)
  const [wanted, setPage] = useState(1)
  const [marks, setMarks] = useState(defaultPicked)
  const last = useRef<string>(undefined)

  const matched = useMemo(() => {
    const found = rows.filter((r) => matches(textOf(r), filters.map((f) => f.of(r)), query, on, filters))
    const value = columns.find((c) => c.id === sort?.id)?.sort
    if (!sort || !value) return found
    const none = (v: unknown) => v === null || v === undefined || v === ""
    return found.toSorted((a, b) => {
      const [x, y] = [value(a), value(b)]
      if (none(x) || none(y)) return Number(none(x)) - Number(none(y))
      const order = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y))
      return sort.down ? -order : order
    })
  }, [rows, columns, filters, textOf, query, on, sort])

  const pages = Math.max(1, Math.ceil(matched.length / pageSize))
  const page = Math.min(wanted, pages)
  const shown = matched.slice((page - 1) * pageSize, page * pageSize)
  // Rows that were filtered out or deleted do not count as selected.
  const picked = matched.filter((r) => marks.includes(r.id))
  const onPage = shown.filter((r) => marks.includes(r.id)).length
  const first = <A,>(set: (value: A) => void) => (value: A) => { set(value); setPage(1) }

  return {
    query, setQuery: first(setQuery), on, setOn: first(setOn), sort, setSort: first(setSort),
    page, setPage, pages, pageSize, matched, shown, picked,
    /** If the whole table fits on one page, sorting slides the rows to their new places. With several pages almost all rows change, so they enter from scratch. */
    view: [page, query, on, rows.length > pageSize && sort && `${sort.id} ${sort.down}`].join("|"),
    whole: shown.length > 0 && onPage === shown.length,
    partial: onPage > 0 && onPage < shown.length,
    /** Hold Shift to select the whole range from the previously picked row. */
    pick(id: string, yes: boolean, range: boolean) {
      const from = range ? matched.findIndex((r) => r.id === last.current) : -1
      const at = matched.findIndex((r) => r.id === id)
      const ids = from < 0 ? [id] : matched.slice(Math.min(from, at), Math.max(from, at) + 1).map((r) => r.id)
      last.current = id
      setMarks((now) => (yes ? [...new Set([...now, ...ids])] : now.filter((m) => !ids.includes(m))))
    },
    pickPage: (yes: boolean) => setMarks((now) => (yes ? [...new Set([...now, ...shown.map((r) => r.id)])] : now.filter((m) => !shown.some((r) => r.id === m)))),
    pickAll: () => setMarks(matched.map((r) => r.id)),
    clear: () => setMarks([]),
    reset: () => { setQuery(""); setOn([]); setPage(1) },
  }
}

export type DataState<T extends { id: string }> = ReturnType<typeof useDataTable<T>>
