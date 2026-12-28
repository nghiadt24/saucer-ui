import { BellRing, Pencil, RotateCcw } from "lucide-react"
import { useRef, type ReactNode } from "react"
import { Badge, type BadgeProps } from "@/components/badge/badge"
import { Button } from "@/components/button/button"
import { SheetSection } from "@/components/sheet/sheet"
import { useShake } from "@/lib/motion"
import { useWords } from "@/lib/words"
import { late, owed, paid, toDate, type Customer, type CustomerState, type InvoiceState } from "./customer"
import type { CustomersText } from "./text"
import type { CustomersState } from "./use-customers"

export const tones: Record<CustomerState | InvoiceState, BadgeProps["tone"]> = { trial: "active", active: "success", late: "danger", ended: "neutral", paid: "success", due: "active" }

/** Three numbers that come before everything else. */
function Numbers({ customer: c, text, loading }: { customer: Customer; text: CustomersText; loading: boolean }) {
  const [had, debt] = [paid(c), owed(c)]
  const wait = <span aria-hidden className="my-1.5 block h-4 w-14 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
  const cells: [string, ReactNode, boolean?][] = [
    [text.paid, had === undefined ? loading && wait : had ? text.money(had) : text.nothing],
    [text.owed, debt === undefined ? loading && wait : debt ? text.money(debt) : text.nothing, late(c) && !!debt],
    [text.since, text.month(toDate(c.since))],
  ]
  return (
    <dl className="flex max-w-xl justify-between gap-3">
      {cells.filter(([, value]) => value).map(([name, value, bad]) => (
        <div key={name} className="flex min-w-0 flex-col-reverse">
          <dt className="truncate text-sm text-muted-foreground">{name}</dt>
          <dd className={`truncate text-lg font-semibold tabular-nums ${bad ? "text-destructive" : ""}`}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Contact({ customer: c, text }: { customer: Customer; text: CustomersText }) {
  const rows: [string, ReactNode][] = [
    [text.email, <a key="email" href={`mailto:${c.email}`} className="rounded-lg underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">{c.email}</a>],
    [text.phone, c.phone],
    [text.plan, c.plan],
    [text.state, <Badge key="state" tone={tones[c.state]}>{text.states[c.state]}</Badge>],
  ]
  return <dl className="flex flex-col gap-2 text-sm">{rows.filter(([, value]) => value).map(([name, value]) => <div key={name} className="flex min-h-6 items-center justify-between gap-4"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="min-w-0 text-end font-medium wrap-anywhere">{value}</dd></div>)}</dl>
}

function Invoices({ customer: c, text, onRetry }: { customer: Customer; text: CustomersText; onRetry: () => void }) {
  const words = useWords()
  if (!c.invoices) {
    if (c.failed) return <div role="alert" className="flex min-h-10 flex-wrap items-center justify-between gap-2 text-sm"><span>{text.invoicesFailed}</span><Button onClick={onRetry}><RotateCcw aria-hidden className="size-4" />{words.retry}</Button></div>
    return (
      <div role="status" aria-busy aria-label={text.loadingInvoices} className="flex flex-col gap-1">
        {["w-24", "w-32"].map((w) => <span key={w} className="flex h-12 animate-pulse items-center justify-between motion-reduce:animate-none"><span className={`h-3 rounded-lg bg-muted ${w}`} /><span className="h-3 w-12 rounded-lg bg-muted" /></span>)}
      </div>
    )
  }
  if (!c.invoices.length) return <p className="text-sm text-muted-foreground">{text.noInvoices}</p>
  return (
    <ul className="flex flex-col gap-1">
      {c.invoices.map((i) => (
        <li key={i.id} className="flex min-h-12 items-center gap-3 text-sm">
          <span className="min-w-0 flex-1"><span className="block truncate font-medium">{i.name}</span><span className="block text-muted-foreground">{text.day(toDate(i.date))}</span></span>
          {i.state !== "paid" && <Badge tone={tones[i.state]}>{text.invoiceStates[i.state]}</Badge>}
          <span className="shrink-0 font-medium tabular-nums">{text.money(i.amount)}</span>
        </li>
      ))}
    </ul>
  )
}

/** The first dot is bold: the latest event. A new event slides in from the top. */
function Activity({ customer: c, text }: { customer: Customer; text: CustomersText }) {
  return (
    <ol className="flex flex-col text-sm">
      {c.events?.map((e, i) => (
        <li key={e.id} className="relative flex gap-3 pb-4 pl-5 transition duration-350 ease-pop last:pb-0 starting:-translate-y-3 starting:opacity-0 motion-reduce:transition-none">
          <span aria-hidden className={`absolute top-1.5 left-0 size-2 rounded-xs ${i ? "bg-border" : "bg-foreground"}`} />
          <span className="min-w-0 flex-1">{e.text}</span>
          <time dateTime={toDate(e.at).toISOString()} className="shrink-0 text-muted-foreground tabular-nums">{text.day(toDate(e.at))}</time>
        </li>
      ))}
    </ol>
  )
}

/** The groups of the detail panel. It is an array so the groups can appear one by one. */
export const sections = (c: Customer, { text, on }: CustomersState) => [
  <SheetSection key="n"><Numbers customer={c} text={text} loading={!!on.onLoad && !c.failed} /></SheetSection>,
  (c.invoices || on.onLoad) && <SheetSection key="i" title={text.invoices}><Invoices customer={c} text={text} onRetry={() => on.onLoad?.(c)} /></SheetSection>,
  <SheetSection key="c" title={text.contact}><Contact customer={c} text={text} /></SheetSection>,
  !!c.events?.length && <SheetSection key="a" title={text.activity}><Activity customer={c} text={text} /></SheetSection>,
].filter(Boolean)

/** For an overdue customer the main action is to remind. With nothing owed, only editing is left. */
export function Actions({ state, customer: c }: { state: CustomersState; customer: Customer }) {
  const { text, missed } = state
  const words = useWords()
  const bar = useRef<HTMLDivElement>(null)
  const broken = missed === c.id
  useShake(bar, broken)
  return (
    <div ref={bar} className="flex min-w-0 flex-wrap items-center justify-end gap-2">
      {broken && <p role="alert" className="min-w-0 flex-1 basis-32 pl-3 text-sm text-pretty text-destructive transition duration-300 ease-pop starting:translate-y-1.5 starting:opacity-0 motion-reduce:transition-none">{text.remindFailed}</p>}
      {state.on.onEdit && <Button onClick={() => state.setForm({ customer: c })}><Pencil aria-hidden className="size-4.5" />{text.edit}</Button>}
      {state.on.onRemind && late(c) && <Button tone="solid" busy={state.reminding === c.id} onClick={() => state.remindHere(c)}><BellRing aria-hidden className="size-4.5" />{broken ? words.retry : text.remind}</Button>}
    </div>
  )
}
