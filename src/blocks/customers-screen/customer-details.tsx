import { BellRing, Pencil } from "lucide-react"
import { useRef, type ReactNode } from "react"
import { Badge, type BadgeProps } from "@/components/badge/badge"
import { Button } from "@/components/button/button"
import { SheetSection } from "@/components/sheet/sheet"
import { useShake } from "@/lib/motion"
import { useWords } from "@/lib/words"
import { late, owed, paid, type Customer, type CustomerState, type InvoiceState } from "./customer"
import type { CustomersText } from "./text"
import type { CustomersState } from "./use-customers"

export const tones: Record<CustomerState | InvoiceState, BadgeProps["tone"]> = { active: "success", late: "danger", ended: "neutral", paid: "success", due: "active" }

/** Three numbers that come before everything else. */
function Numbers({ customer: c, text }: { customer: Customer; text: CustomersText }) {
  const debt = owed(c)
  const cells: [string, string, boolean?][] = [[text.paid, text.money(paid(c))], [text.owed, debt ? text.money(debt) : text.nothing, late(c) > 0], [text.since, text.month(new Date(c.since))]]
  return (
    <dl className="flex max-w-xl justify-between gap-3">
      {cells.map(([name, value, bad]) => (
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
    [text.email, <a href={`mailto:${c.email}`} className="rounded-lg underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">{c.email}</a>],
    [text.phone, c.phone ?? <span className="text-muted-foreground">{text.nothing}</span>],
    [text.plan, c.plan],
    [text.state, <Badge tone={tones[c.state]}>{text.states[c.state]}</Badge>],
  ]
  return <dl className="flex flex-col gap-2 text-sm">{rows.map(([name, value]) => <div key={name} className="flex min-h-6 items-center justify-between gap-4"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="min-w-0 text-end font-medium wrap-anywhere">{value}</dd></div>)}</dl>
}

function Invoices({ customer: c, text }: { customer: Customer; text: CustomersText }) {
  if (!c.invoices.length) return <p className="text-sm text-muted-foreground">{text.noInvoices}</p>
  return (
    <ul className="flex flex-col gap-1">
      {c.invoices.map((i) => (
        <li key={i.id} className="flex min-h-12 items-center gap-3 text-sm">
          <span className="min-w-0 flex-1"><span className="block truncate font-medium">{i.name}</span><span className="block text-muted-foreground">{text.day(new Date(i.date))}</span></span>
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
          <time dateTime={new Date(e.at).toISOString()} className="shrink-0 text-muted-foreground tabular-nums">{text.day(new Date(e.at))}</time>
        </li>
      ))}
    </ol>
  )
}

/** The groups of the detail panel. It is an array so the groups can appear one by one. */
export const sections = (c: Customer, text: CustomersText) => [
  <SheetSection key="n"><Numbers customer={c} text={text} /></SheetSection>,
  <SheetSection key="i" title={text.invoices}><Invoices customer={c} text={text} /></SheetSection>,
  <SheetSection key="c" title={text.contact}><Contact customer={c} text={text} /></SheetSection>,
  <SheetSection key="a" title={text.activity}><Activity customer={c} text={text} /></SheetSection>,
]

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
      <Button onClick={() => state.setForm({ customer: c })}><Pencil aria-hidden className="size-4.5" />{text.edit}</Button>
      {late(c) > 0 && <Button tone="solid" busy={state.reminding === c.id} onClick={() => state.remindHere(c)}><BellRing aria-hidden className="size-4.5" />{broken ? words.retry : text.remind}</Button>}
    </div>
  )
}
