import { Archive, BellRing, CloudOff, Download, Pencil, RotateCcw, Trash2, UserPlus } from "lucide-react"
import type { KeyboardEvent, MouseEvent } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { Badge } from "@/components/badge/badge"
import { Button } from "@/components/button/button"
import { DataTable, type DataColumn } from "@/components/data-table/data-table"
import { EmptyState } from "@/components/empty-state/empty-state"
import { useWords } from "@/lib/words"
import { late, paid, toDate, type Customer } from "./customer"
import { tones } from "./customer-details"
import type { CustomersState } from "./use-customers"

/** Page name, add button and table. Pressing anywhere on a row opens the customer, except the checkbox and menu. */
export function CustomersList({ state, pageSize = 10, brief }: { state: CustomersState; pageSize?: number; /** Only the name and status are left, when the detail is right beside. */ brief?: boolean }) {
  const { text, customers, status, current, open, on, list, createButton } = state
  const words = useWords()
  const failed = status === "failed" && !customers.length
  const bare = status === "ready" && !customers.length
  const gone = on.archive ? <Archive aria-hidden /> : <Trash2 aria-hidden />
  const known = customers.every((c) => paid(c) !== undefined)
  const columns: DataColumn<Customer>[] = [
    { id: "name", name: text.name, sort: (c) => c.name, cell: (c) => (
      <span className="flex min-w-0 items-center gap-3">
        <span className="hidden @md:block"><Avatar name={c.name} src={c.src} /></span>
        <button type="button" data-opener aria-current={c === current || undefined} onClick={(e) => { e.currentTarget.focus(); open(c) }} className="min-w-0 cursor-pointer truncate rounded-lg text-start font-medium outline-none underline-offset-4 group-hover/line:underline focus-visible:ring-2 focus-visible:ring-ring @xl:text-base">{c.name}</button>
      </span>
    ) },
    { id: "state", name: text.state, width: 7.75, sort: (c) => text.states[c.state], cell: (c) => <Badge tone={tones[c.state]}>{text.states[c.state]}</Badge> },
    { id: "plan", name: text.plan, width: 7, roomy: true, sort: (c) => c.plan, cell: (c) => c.plan },
    { id: "since", name: text.since, width: 8, roomy: true, sort: (c) => toDate(c.since).getTime(), cell: (c) => text.month(toDate(c.since)) },
    ...(known ? [{ id: "paid", name: text.paid, width: 8.5, end: true, roomy: true, sort: (c: Customer) => paid(c) || null, cell: (c: Customer) => <span className={paid(c) ? undefined : "text-muted-foreground"}>{paid(c) ? text.money(paid(c)!) : text.nothing}</span> }] : []),
  ]
  // Only the states in use, so an app without trials never offers that filter.
  const states = Object.entries(text.states).filter(([id]) => customers.some((c) => c.state === id))
  const plans = [...new Set(customers.map((c) => c.plan))]
  const click = (e: MouseEvent<HTMLElement>) => {
    const at = e.target as HTMLElement
    const id = at.closest<HTMLElement>("tr[data-row]")?.dataset.row
    // The menu and confirm dialog live elsewhere in the page, but their presses still bubble here.
    if (!id || !e.currentTarget.contains(at) || at.closest("button, label, a, input")) return
    state.opener(id)?.focus()
    const hit = customers.find((c) => c.id === id)
    if (hit) open(hit)
  }
  /** While the panel is open, the up and down arrows move to the next customer and Escape closes it. */
  const step = (e: KeyboardEvent<HTMLElement>) => {
    const at = e.target as HTMLElement
    if (!brief || !at.matches("[data-opener]")) return
    if (e.key === "Escape") return state.close()
    if (!/^Arrow(Up|Down)$/.test(e.key)) return
    e.preventDefault()
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("tr:not([inert]) [data-opener]")]
    const next = all[all.indexOf(at) + (e.key === "ArrowDown" ? 1 : -1)]
    next?.focus()
    const hit = customers.find((c) => c.id === next?.closest<HTMLElement>("tr")?.dataset.row)
    if (hit) open(hit)
  }
  return (
    <div ref={list} onClick={click} onKeyDown={step} className="flex min-w-0 flex-col gap-6 [&_tbody_tr]:cursor-pointer [&_tr:has([aria-current=true])>td]:bg-accent">
      <header className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{text.title}</h1>
        {on.onCreate && !bare && !failed && <Button ref={createButton} tone="solid" onClick={() => state.setForm({})}><UserPlus aria-hidden className="size-4.5" />{text.create}</Button>}
      </header>
      {failed
        ? <EmptyState title={text.loadFailed} note={text.loadFailedNote} icon={<CloudOff />} actions={on.onRetry && [{ id: "retry", name: words.retry, icon: <RotateCcw />, onSelect: on.onRetry }]} />
        : <DataTable
            label={text.title} searchLabel={text.search} rows={customers} columns={brief ? columns.slice(0, 2) : columns} loading={status === "loading" && !customers.length} pageSize={pageSize}
            nameOf={(c) => c.name} textOf={(c) => `${c.name} ${c.email} ${c.phone ?? ""}`}
            filters={[
              { id: "state", name: text.state, column: "state", of: (c) => c.state, options: states.map(([id, name]) => ({ id, name })) },
              { id: "plan", name: text.plan, column: "plan", of: (c) => `plan-${c.plan}`, options: plans.map((p) => ({ id: `plan-${p}`, name: p })) },
            ]}
            bulk={on.onExport || on.onRemove ? [
              ...(on.onExport ? [{ id: "export", name: text.exportFile, icon: <Download aria-hidden />, onSelect: state.exportMany }] : []),
              ...(on.onRemove ? [{ id: "remove", name: text.remove, icon: gone, danger: true, warning: text.removeWarning, onSelect: state.removeMany }] : []),
            ] : undefined}
            actionsOf={on.onEdit || on.onRemind || on.onRemove ? (c) => [
              ...(on.onEdit ? [{ id: "edit", name: text.edit, icon: <Pencil />, onSelect: () => state.setForm({ customer: c }) }] : []),
              ...(on.onRemind && late(c) ? [{ id: "remind", name: text.remind, icon: <BellRing />, onSelect: () => void state.remind(c) }] : []),
              ...(on.onRemove ? [{ id: "remove", name: text.remove, icon: gone, danger: true, warning: text.removeWarning, onSelect: () => void state.remove([c]) }] : []),
            ] : undefined}
            empty={<EmptyState title={text.empty} note={text.emptyNote} actions={on.onCreate && [{ id: "create", name: text.create, icon: <UserPlus />, onSelect: () => state.setForm({}) }]} />}
          />}
    </div>
  )
}
