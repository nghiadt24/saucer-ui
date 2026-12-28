import { Checkbox as Base } from "@base-ui/react/checkbox"
import { ArrowUp, X } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { choiceBox, choiceMark } from "@/components/choice-group/choice-group"
import { IconButton } from "@/components/icon-button/icon-button"
import { Pagination } from "@/components/pagination/pagination"
import { SearchFilter } from "@/components/search-filter/search-filter"
import { Table, type TableColumn } from "@/components/table/table"
import { press, useShake } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { useDataTable, type BulkAction, type DataColumn, type DataState, type DataTableProps } from "./use-data-table"

export type { BulkAction, DataColumn, DataFilter, DataTableProps } from "./use-data-table"

const stroke = "opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset,opacity] delay-60 duration-300 ease-soft motion-reduce:transition-none"

/** A checkbox with no text next to it. The whole table cell can be pressed. */
function Tick({ label, checked, partial, disabled, head, onChange }: { label: string; checked: boolean; partial?: boolean; disabled?: boolean; head?: boolean; onChange: (yes: boolean, range: boolean) => void }) {
  return (
    <label data-head-tick={head || undefined} className={cn("group/row grid h-11 cursor-pointer place-items-center select-none", disabled && "cursor-not-allowed")}>
      <Base.Root aria-label={label} checked={checked} indeterminate={partial} disabled={disabled} onCheckedChange={(yes, d) => onChange(yes, "shiftKey" in d.event && !!d.event.shiftKey)} className={cn(choiceMark, choiceBox, "rounded-md")}>
        <Base.Indicator keepMounted render={
          <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="group/mark size-3.5">
            <path d="M2.5 7.5 5.5 10.5 11.5 4" pathLength={1} className={cn(stroke, "group-data-checked/mark:opacity-100 group-data-checked/mark:[stroke-dashoffset:0]")} />
            <path d="M3 7h8" pathLength={1} className={cn(stroke, "group-data-indeterminate/mark:opacity-100 group-data-indeterminate/mark:[stroke-dashoffset:0]")} />
          </svg>
        } />
      </Base.Root>
    </label>
  )
}

/** Press once for ascending, twice for descending, three times for the original order. The arrow has its space reserved so the text does not shift. */
function SortHead<T extends { id: string }>({ column, table }: { column: DataColumn<T>; table: DataState<T> }) {
  const { sort, setSort } = table
  const mine = sort?.id === column.id
  return (
    <button
      type="button"
      onClick={() => setSort(!mine ? { id: column.id, down: false } : sort.down ? null : { id: column.id, down: true })}
      className={cn(press, "group/sort -mx-2 inline-flex h-8 max-w-[calc(100%+1rem)] cursor-pointer items-center gap-1 rounded-lg px-2 font-medium outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", mine && "text-foreground", column.end && "flex-row-reverse")}
    >
      <span className="truncate">{column.name}</span>
      <ArrowUp aria-hidden className={cn("size-4 shrink-0 transition duration-350 ease-spring motion-reduce:transition-none", mine ? sort.down && "rotate-180" : "scale-50 opacity-0 group-hover/sort:scale-100 group-hover/sort:opacity-60 group-focus-visible/sort:scale-100 group-focus-visible/sort:opacity-60")} />
    </button>
  )
}

const sortedOf = <T extends { id: string }>(table: DataState<T>, id: string) => (table.sort?.id === id ? (table.sort.down ? "descending" : "ascending") : undefined)

/** Adds a checkbox column at the start and a menu column at the end. */
function useColumns<T extends { id: string }>({ nameOf, bulk, actionsOf }: DataTableProps<T>, table: DataState<T>, busy: boolean, columns: TableColumn<T>[]): TableColumn<T>[] {
  const words = useWords()
  return [
    ...(bulk ? [{
      id: "_tick", name: "", width: 2.75, control: true,
      head: <Tick head label={words.selectPage} checked={table.whole} partial={table.partial} disabled={busy || !table.shown.length} onChange={table.pickPage} />,
      cell: (r: T) => <Tick label={words.selectRow(nameOf(r))} checked={table.picked.includes(r)} disabled={busy} onChange={(yes, range) => table.pick(r.id, yes, range)} />,
    }] : []),
    ...columns,
    ...(actionsOf ? [{ id: "_menu", name: "", width: 3.25, control: true, head: <span />, cell: (r: T) => { const actions = actionsOf(r); return actions.length > 0 && <ActionMenu label={nameOf(r)} actions={actions} /> } }] : []),
  ]
}

/** The range being viewed on the left, pagination on the right. */
function Foot<T extends { id: string }>({ table, loading, total }: { table: DataState<T>; loading?: boolean; total: number }) {
  const words = useWords()
  const { page, pages, pageSize, matched, setPage } = table
  const from = (page - 1) * pageSize + 1
  return (
    <div className="flex h-12 items-center justify-between gap-3 pr-1 pl-4 text-sm text-muted-foreground">
      <span className="shrink-0 tabular-nums">{!loading && matched.length > 0 && words.range(from, Math.min(from + pageSize - 1, matched.length), matched.length)}</span>
      {/* If the whole table fits on one page there is nowhere to go. If filtering leaves one page, the space is still kept. */}
      {total > pageSize && <Pagination page={page} pages={pages} onPageChange={setPage} />}
    </div>
  )
}

function NoMatch<T extends { id: string }>({ table }: { table: DataState<T> }) {
  const words = useWords()
  return <div className="flex flex-col items-center gap-3"><p className="text-base font-medium">{words.noMatch}</p><Button onClick={table.reset}>{words.clearFilters}</Button></div>
}

/** The action being confirmed, running or just failed. */
function useBulk<T extends { id: string }>(table: DataState<T>, root: RefObject<HTMLElement | null>, actions: BulkAction<T>[] = []) {
  const [doing, setDoing] = useState<{ action: BulkAction<T>; step: "asking" | "busy" | "failed" }>()
  const home = () => root.current?.querySelector<HTMLElement>("[data-head-tick] [role=checkbox]")?.focus()
  async function run(action: BulkAction<T>) {
    setDoing({ action, step: "busy" })
    try {
      // Retry calls the latest function, not the old one kept from the previous press.
      await (actions.find((a) => a.id === action.id) ?? action).onSelect(table.picked)
      setDoing(undefined)
      table.clear()
      requestAnimationFrame(home)
    } catch {
      setDoing({ action, step: "failed" })
    }
  }
  return {
    doing, run,
    busy: doing?.step === "busy",
    start: (action: BulkAction<T>) => (action.danger ? setDoing({ action, step: "asking" }) : void run(action)),
    stop: () => setDoing(undefined),
    leave: () => { setDoing(undefined); table.clear(); home() },
  }
}

const face = "col-start-1 row-start-1 min-w-0 transition duration-320 ease-pop motion-reduce:transition-none"

/** One spot, many faces. The old face floats up, the new one floats in, and the spot keeps its size. */
function Side({ show, children }: { show: boolean; children: ReactNode }) {
  return <div inert={!show} aria-hidden={!show || undefined} className={cn(face, !show && "pointer-events-none translate-y-2 opacity-0 duration-150")}>{children}</div>
}

/** Lies exactly over the column names, to the right of the select all checkbox. */
function Bulk<T extends { id: string }>({ table, actions = [], work }: { table: DataState<T>; actions?: BulkAction<T>[]; work: ReturnType<typeof useBulk<T>> }) {
  const words = useWords()
  const { picked, matched, whole } = table
  const { doing, busy, run, start, stop, leave } = work
  const count = picked.length
  // Keep the old number while leaving, so it does not flash to 0.
  const [seen, setSeen] = useState(count)
  if (count && count !== seen) setSeen(count)
  const [kept, setKept] = useState(doing)
  if (doing && doing !== kept) setKept(doing)
  const open = count > 0
  const asks = open && !!doing && (doing.step !== "busy" || !!doing.action.danger)
  const failed = kept?.step === "failed"
  const cancel = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  useShake(bar, failed && asks)
  useEffect(() => { if (asks) cancel.current?.focus() }, [asks])
  const back = () => {
    const id = doing?.action.id
    stop()
    requestAnimationFrame(() => bar.current?.querySelector<HTMLElement>(`[data-bulk="${id}"]`)?.focus())
  }
  return (
    <div ref={bar} onKeyDown={(e) => e.key === "Escape" && asks && !busy && back()} className={cn("absolute top-1.25 right-1.25 left-13.25 z-1 grid h-11 items-center overflow-clip", !open && "pointer-events-none")}>
      <Side show={open && !asks}>
        <div className="flex h-11 items-center gap-1 px-1 text-sm">
          <IconButton aria-label={words.clearSelection} disabled={busy} onClick={leave} className="cursor-pointer"><X aria-hidden /></IconButton>
          <span role="status" className="shrink-0 font-medium tabular-nums">
            {open && <span key={seen} className="inline-block transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{words.selected(seen)}</span>}
          </span>
          {whole && matched.length > count && <button type="button" disabled={busy} onClick={table.pickAll} className={cn(press, "h-8 cursor-pointer truncate rounded-lg px-2 text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}>{words.selectAll(matched.length)}</button>}
          <span className="flex-1" />
          <span className="hidden gap-1 @xl:flex">
            {actions.map((a) => <Button key={a.id} data-bulk={a.id} busy={busy && doing?.action.id === a.id} disabled={busy && doing?.action.id !== a.id} onClick={() => start(a)} className="px-3 [&_svg]:size-4.5">{a.icon}{a.name}</Button>)}
          </span>
          <span className="@xl:hidden">
            {busy ? <Button busy className="w-10 px-0">{doing?.action.name}</Button> : <ActionMenu label={words.selected(seen)} actions={actions.map((a) => ({ ...a, onSelect: () => void run(a) }))} />}
          </span>
        </div>
      </Side>
      <Side show={asks}>
        <div className="flex min-h-11 items-center justify-between gap-3 pr-1 pl-4 text-sm">
          <p role={failed ? "alert" : undefined} className="min-w-0">
            <span className={cn("block font-medium", failed && "text-destructive")}>{failed ? words.failed : kept && words.confirm(kept.action.name, seen)}</span>
            {!failed && kept?.action.warning && <span className="hidden truncate text-muted-foreground @lg:block">{kept.action.warning}</span>}
          </p>
          <span className="flex shrink-0 gap-1">
            <Button ref={cancel} disabled={busy} onClick={back}>{words.cancel}</Button>
            {kept && <Button tone={failed ? "plain" : "danger"} busy={busy} onClick={() => run(kept.action)}>{failed ? words.retry : kept.action.name}</Button>}
          </span>
        </div>
      </Side>
    </div>
  )
}

/** Column titles sit on the tray. When rows are selected, the header row turns into an action bar, right next to the box just pressed. */
export function DataTable<T extends { id: string }>(props: DataTableProps<T>) {
  const { label, searchLabel, columns, rows, filters = [], bulk, loading, empty } = props
  const root = useRef<HTMLDivElement>(null)
  const table = useDataTable(props)
  const work = useBulk(table, root, bulk)
  const flipped = table.picked.length > 0
  const all = useColumns(props, table, work.busy, columns.map((c) => ({
    ...c, sorted: sortedOf(table, c.id),
    head: <span inert={flipped} className={`block transition duration-300 ease-pop motion-reduce:transition-none ${flipped ? "-translate-y-2 opacity-0" : ""}`}>{c.sort ? <SortHead column={c} table={table} /> : <span className="block truncate">{c.name}</span>}</span>,
  })))
  if (!rows.length && !loading && empty) return empty
  return (
    <div ref={root} className="@container flex min-w-0 flex-col gap-3">
      <SearchFilter label={searchLabel} query={table.query} onQueryChange={table.setQuery} filters={filters} selected={table.on} onSelectedChange={table.setOn} count={loading ? undefined : table.matched.length} />
      <div className="relative">
        <Table
          label={label}
          columns={all}
          rows={table.shown}
          hold={loading ? table.pageSize : Math.min(rows.length, table.pageSize)}
          loading={loading}
          marked={table.picked.map((r) => r.id)}
          view={table.view}
          empty={<NoMatch table={table} />}
          foot={<Foot table={table} loading={loading} total={rows.length} />}
        />
        {bulk && <Bulk table={table} actions={bulk} work={work} />}
      </div>
    </div>
  )
}
