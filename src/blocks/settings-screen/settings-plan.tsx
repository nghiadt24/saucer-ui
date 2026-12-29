import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Download } from "lucide-react"
import { useState } from "react"
import { Badge } from "@/components/badge/badge"
import { Banner } from "@/components/banner/banner"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { Progress } from "@/components/progress/progress"
import { Switch } from "@/components/switch/switch"
import { press } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { cycleOf, fits, isFree, saved, uses, type Invoice } from "./settings"
import { Group, Swap } from "./settings-parts"
import type { PlanDraft, SettingsState } from "./use-settings"

export function PlanGroup({ state, draft }: { state: SettingsState; draft: PlanDraft }) {
  return (
    <Group title={state.text.plan}>
      <div className="flex flex-col gap-6">
        <PlanChoice state={state} draft={draft} />
        <UsageBars state={state} />
      </div>
    </Group>
  )
}

/** The plans in one row, or under each other where a row would be tight. Choosing one only changes the bill beside it. */
function PlanChoice({ state, draft }: { state: SettingsState; draft: PlanDraft }) {
  const { text, plans, plan: current, seats, onPlan } = state
  const save = Math.max(...plans.map(saved))
  return (
    <div className="@container flex flex-col gap-3">
      <RadioGroup aria-label={text.plan} value={draft.picked.id} onValueChange={(id) => draft.setPlan(id as string)} disabled={!onPlan || draft.busy} className={cn("grid gap-2", plans.length > 3 ? "grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]" : "@md:auto-cols-fr @md:grid-flow-col")}>
        {plans.map((p) => {
          const room = fits(p, seats)
          const off = !room && p.id !== current.id
          const price = cycleOf(p, draft.wanted) === "year" ? p.price.year! : p.price.month
          return (
            <label key={p.id} className={cn("group/plan flex min-w-0 flex-col rounded-control border p-3 transition duration-200 ease-soft has-data-checked:border-foreground has-data-checked:ring-1 has-data-checked:ring-foreground motion-reduce:transition-none", off || !onPlan ? "cursor-not-allowed" : "cursor-pointer not-has-data-checked:hover:border-input")}>
              <span className="flex items-center justify-between gap-2 text-sm font-medium">
                <span className="min-w-0 truncate">{p.name}</span>
                <Radio.Root value={p.id} disabled={off} className="grid size-5 shrink-0 cursor-[inherit] place-items-center rounded-full border border-input bg-card outline-ring transition duration-300 ease-spring group-active/plan:not-data-disabled:scale-80 focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:border-signal data-checked:bg-signal data-disabled:opacity-50 motion-reduce:transition-none">
                  <Radio.Indicator keepMounted className="size-2 rounded-full bg-signal-foreground transition-transform duration-400 ease-spring data-unchecked:scale-0 motion-reduce:transition-none" />
                </Radio.Root>
              </span>
              <span className={cn("flex flex-wrap items-baseline gap-x-1", off && "text-muted-foreground")}><Swap className="text-xl font-semibold tabular-nums">{text.money(price)}</Swap>{!isFree(p) && <span className="text-sm text-muted-foreground">{p.flat ? text.perPlan : text.perSeat}</span>}</span>
              <span className="pt-1 text-sm text-pretty text-muted-foreground">{room ? p.note : text.tooSmall(p.seats!, seats)}</span>
            </label>
          )
        })}
      </RadioGroup>
      {save > 0 && <Switch label={text.yearly} hint={text.saves(save)} disabled={!onPlan || draft.busy} checked={draft.wanted === "year"} onCheckedChange={(on) => draft.setCycle(on ? "year" : "month")} />}
    </div>
  )
}

/** One row each, so the bars line up. Near the end the row says what is left. */
function UsageBars({ state }: { state: SettingsState }) {
  const { text, billing, plan, seats } = state
  const rows = uses(billing, plan, seats, text.seats)
  if (!rows.length) return null
  return (
    <dl className="@container flex min-w-0 flex-col gap-3 text-sm">
      {rows.map((u) => {
        const part = u.limit ? u.used / u.limit : 1
        const near = part >= 0.9
        const amount = (n: number) => `${text.number(n)}${u.unit ? ` ${u.unit}` : ""}`
        return (
          <div key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <dt className="w-24 shrink-0 truncate font-medium @max-sm:w-auto @max-sm:flex-1">{u.name}</dt>
            <dd className="min-w-0 flex-1 @max-sm:order-last @max-sm:basis-full"><Progress bare label={u.name} value={part} tone={near ? "danger" : "neutral"} /></dd>
            <dd className={cn("w-32 shrink-0 text-end tabular-nums @max-sm:w-auto", near ? "text-destructive" : "text-muted-foreground")}>{near ? text.left(amount(Math.max(0, u.limit - u.used))) : text.of(text.number(u.used), amount(u.limit))}</dd>
          </div>
        )
      })}
    </dl>
  )
}

/** Only there when the reader has to do something about the money. */
export function MoneyBanner({ state }: { state: SettingsState }) {
  const { text, unpaid, billing, plan, onPay, onResume } = state
  const until = state.dayShort(billing.next)
  if (unpaid) return <Banner tone="danger" title={text.unpaid} action={onPay && <Button tone="solid" busy={state.working("pay")} onClick={() => void state.pay(unpaid)}>{text.pay(text.money(unpaid.amount))}</Button>}>{text.unpaidNote(until)}</Banner>
  if (billing.ending) return <Banner title={text.ends(plan.name, until)} action={onResume && <Button tone="solid" busy={state.working("resume")} onClick={() => void state.resume()}>{text.keep(plan.name)}</Button>}>{text.endingNote}</Banner>
  return null
}

const FEW = 4
export function InvoicesGroup({ state }: { state: SettingsState }) {
  const { text, billing: { invoices }, onDownload } = state
  const [all, setAll] = useState(false)
  const row = (i: Invoice) => (
    <li key={i.id} className="flex min-h-12 items-center gap-3 text-sm">
      <span className="min-w-0 flex-1 truncate font-medium">{state.day(i.date)}</span>
      {i.state === "failed" && <Badge tone="danger">{text.notPaid}</Badge>}
      <span className="shrink-0 tabular-nums">{text.money(i.amount)}</span>
      {onDownload && <IconButton aria-label={text.download(state.day(i.date))} aria-busy={state.working(`invoice-${i.id}`) || undefined} disabled={state.working(`invoice-${i.id}`)} onClick={() => void state.download(i)} className="-mr-2 cursor-pointer"><Download aria-hidden /></IconButton>}
    </li>
  )
  return (
    <Group title={text.invoices}>
      {!invoices.length && <p className="text-sm text-muted-foreground">{text.noInvoices}</p>}
      <ul className="-mt-1 flex flex-col">{invoices.slice(0, FEW).map(row)}</ul>
      {invoices.length > FEW && <>
        <Reveal open={all}><ul className="flex flex-col">{invoices.slice(FEW).map(row)}</ul></Reveal>
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={cn(press, "-mb-2 -ml-3 h-10 cursor-pointer rounded-control px-3 text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}>{all ? text.showFewer : text.showAll(invoices.length)}</button>
      </>}
    </Group>
  )
}
