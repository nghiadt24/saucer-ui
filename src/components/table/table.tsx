import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"

export type TableColumn<T> = {
  id: string
  name: string
  cell: (row: T) => ReactNode
  /** Width in rem. Columns without one share the rest. */
  width?: number
  /** Numbers and money align right so rows can be compared. */
  end?: boolean
  /** Secondary column: hidden in narrow spaces. */
  roomy?: boolean
  /** Replaces the column title text, for example with a sort button. */
  head?: ReactNode
  sorted?: "ascending" | "descending"
  /** A cell holding a button or checkbox, without the text padding. */
  control?: boolean
}

export type TableProps<T extends { id: string }> = {
  /** Name of the table for screen readers. */
  label: string
  columns: TableColumn<T>[]
  rows: T[]
  /** Keeps room for this many rows, so a page with few rows does not shrink the table. */
  hold?: number
  loading?: boolean
  /** Shown in the middle of the table when there are no rows. */
  empty?: ReactNode
  /** The selected rows. */
  marked?: string[]
  /** Change it when moving to quite different content, such as another page. New rows enter one by one instead of sliding. */
  view?: string
  /** On the tray, below the rows: pagination, totals. */
  foot?: ReactNode
}

const ROW = 3.5
const HEAD = 2.75
const wide = ["70%", "45%", "60%", "80%", "52%"]
const place = <T,>(c: TableColumn<T>) => cn(c.roomy && "hidden @xl:table-cell", c.end && "text-end", !c.control && "px-3")

/** Column names sit on the tray, rows sit on the sheet. */
export function Table<T extends { id: string }>({ label, columns, rows, hold = 0, loading, empty, marked = [], view = "", foot }: TableProps<T>) {
  const bare = !loading && !rows.length
  const keep = Math.max(hold, loading ? hold || 5 : rows.length || 3)
  const least = columns.reduce((sum, c) => sum + (c.roomy ? 0 : c.width ?? 8), 0)
  return (
    <div className={cn("@container min-w-0 rounded-tray border bg-muted p-1", foot && "pb-0")}>
      <div className="relative isolate min-w-0">
        {/* The sheet is its own layer underneath, because tbody cannot round its corners or cast a shadow. */}
        <span aria-hidden style={{ top: `${HEAD}rem` }} className="absolute inset-x-0 bottom-0 -z-1 rounded-field bg-card shadow-1" />
        <div className="overflow-x-auto overscroll-x-contain rounded-field" style={{ minHeight: `calc(${HEAD + keep * ROW}rem + 0.5rem)` }}>
          <table aria-label={label} aria-busy={loading || undefined} style={{ minWidth: `${least}rem` }} className="w-full table-fixed border-separate border-spacing-0 px-1 pb-1 text-sm [&_tbody]:before:block [&_tbody]:before:h-1">
            <colgroup>{columns.map((c) => <col key={c.id} style={{ width: c.width && `${c.width}rem` }} className={cn(c.roomy && "hidden @xl:table-column")} />)}</colgroup>
            <thead>
              <tr className="h-11">
                {columns.map((c) => (
                  <th key={c.id} scope="col" aria-sort={c.sorted} className={cn("text-start font-medium text-muted-foreground", place(c))}>
                    {c.head ?? <span className="block truncate">{c.name}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            {loading ? <Waiting columns={columns} count={keep} /> : !bare && <Rows key={view} {...{ columns, rows, marked }} most={keep} />}
          </table>
        </div>
        {bare && <div style={{ top: `${HEAD}rem` }} className="absolute inset-x-0 bottom-0 grid place-items-center p-4 text-center transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{empty}</div>}
      </div>
      {foot && <div className="py-1">{foot}</div>}
    </div>
  )
}

/** When sorted, rows slide to their new places. A removed row fades first, then the rows below move up. */
function Rows<T extends { id: string }>({ columns, rows, marked, most }: { columns: TableColumn<T>[]; rows: T[]; marked: string[]; most: number }) {
  const body = useRef<HTMLTableSectionElement>(null)
  const tops = useRef(new Map<string, number>())
  const { list, drop } = usePresence(rows)
  const extra = Math.max(0, list.length - most)
  // The leaving row still takes space, so a new row behind it waits its turn.
  const late = new Set(list.filter((e) => !e.leaving).slice(-extra || Infinity).map((e) => e.item.id))
  const shown = list.filter((e) => !late.has(e.item.id))

  // Two selected rows next to each other join into one block.
  const on = (i: number) => !!shown[i] && !shown[i].leaving && marked.includes(shown[i].item.id)
  const joined = (i: number, step: number) => on(i) && on(i + step)

  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const next = new Map<string, number>()
    for (const row of body.current?.rows ?? []) {
      const id = row.dataset.row!
      const top = row.offsetTop
      const from = tops.current.get(id)
      next.set(id, top)
      if (from !== undefined && from !== top && !still) row.animate({ translate: [`0 ${from - top}px`, "0 0"] }, { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    }
    tops.current = next
  })

  return (
    <tbody ref={body}>
      {shown.map(({ item, leaving }, i) => (
        <tr
          key={item.id}
          data-row={item.id}
          data-marked={marked.includes(item.id) || undefined}
          inert={leaving}
          onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === "opacity" && leaving && drop(item.id)}
          style={{ "--late": `${Math.min(i, 10) * 28}ms` } as CSSProperties}
          className={cn("group/line h-14 transition-opacity duration-300 ease-soft starting:opacity-0 starting:delay-(--late) motion-reduce:duration-1", leaving ? "opacity-0 delay-0 duration-180" : "delay-(--late)")}
        >
          {columns.map((c) => (
            <td key={c.id} className={cn("transition-colors duration-150 group-hover/line:bg-muted group-data-marked/line:bg-muted first:rounded-s-control last:rounded-e-control motion-reduce:transition-none", joined(i, -1) && "rounded-t-none!", joined(i, 1) && "rounded-b-none!", place(c), c.end && "tabular-nums")}>
              {c.control ? c.cell(item) : <div className="truncate">{c.cell(item)}</div>}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}

/** The column titles are real, only the data is a skeleton. A band of light passes over each row. */
function Waiting<T>({ columns, count }: { columns: TableColumn<T>[]; count: number }) {
  const body = useRef<HTMLTableSectionElement>(null)
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const loops = [...body.current!.rows].map((row, i) => row.animate({ opacity: [1, 0.45, 1, 1] }, { duration: 1600, iterations: Infinity, delay: i * 110, easing: "ease-in-out" }))
    return () => loops.forEach((l) => l.cancel())
  }, [count])
  return (
    <tbody ref={body} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <tr key={i} className="h-14">
          {columns.map((c, at) => (
            <td key={c.id} className={place(c)}>
              {!c.control && <span style={{ width: wide[(i + at) % wide.length] }} className={cn("inline-block h-3.5 rounded-lg bg-border align-middle", c.end && "max-w-16")} />}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}
