import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/button/button"
import { Sheet, SheetSection } from "@/components/sheet/sheet"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { each, planCost } from "./settings"
import { Swap, Tray } from "./settings-parts"
import type { PlanDraft, SettingsState } from "./use-settings"

/** `extra` counts the people being invited, who are on the bill before they are asked. */
type BillProps = { state: SettingsState; draft: PlanDraft; extra: number }

/** The sum on the next bill, with everything not confirmed yet. A plan that is ending is not charged again. */
function sumOf({ state, draft, extra }: BillProps) {
  if (state.billing.ending && !draft.changed) return 0
  const more = (state.billing.extras ?? []).reduce((sum, x) => sum + x.amount, 0)
  return Math.max(0, Math.round((planCost(draft.picked, draft.cycle, state.seats + extra) + more) * 100) / 100)
}

/** A slip of paper with a torn edge, lying on the tray. A new sum makes it feed out again. */
export function NextBill(props: BillProps) {
  const paper = useRef<HTMLDivElement>(null)
  const sum = sumOf(props)
  const last = useRef(sum)
  useEffect(() => {
    if (last.current === sum) return
    last.current = sum
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    paper.current?.animate({ translate: ["0 0", "0 -14px", "0 3px", "0 0"] }, { duration: 460, easing: "cubic-bezier(0.3, 1.3, 0.5, 1)" })
  }, [sum])
  return (
    <div className="rounded-tray border bg-muted p-1">
      <div className="overflow-clip rounded-t-field">
        <div ref={paper} className="bg-card mask-[conic-gradient(from_-45deg_at_bottom,transparent,black_1deg_89deg,transparent_90deg)] mask-size-[14px_100%] mask-position-[50%] px-5 pt-4 pb-8 text-card-foreground">
          <h2 className="pb-3 font-semibold">{props.state.text.bill}</h2>
          <Lines {...props} />
        </div>
      </div>
      <Foot {...props} />
    </div>
  )
}

/** The same bill where there is no room beside the settings: the sum stays in view, the lines are one press away. */
export function BillBar(props: BillProps) {
  const { state: { text }, draft } = props
  const [open, setOpen] = useState(false)
  return (
    <div className="flex shrink-0 items-center gap-3 border-t bg-card px-4 py-2 text-card-foreground">
      <p className="min-w-0 flex-1 text-sm"><Swap className="text-lg/6 font-semibold tabular-nums">{text.money(sumOf(props))}</Swap><span className="block truncate text-muted-foreground">{draft.changed ? text.unconfirmed : text.bill}</span></p>
      <Button tone={draft.changed ? "solid" : "plain"} onClick={() => setOpen(true)}>{draft.changed ? text.review : text.seeBill}</Button>
      <Sheet side="bottom" title={text.bill} open={open} onOpenChange={setOpen} foot={<Foot {...props} onDone={() => setOpen(false)} />}><SheetSection><Lines {...props} /></SheetSection></Sheet>
    </div>
  )
}

/** Every line that makes up the sum. What is not confirmed yet carries a mark. */
function Lines(props: BillProps) {
  const { state, draft: { picked, cycle, changed }, extra } = props
  const { text, plan, seats, billing, unpaid, free } = state
  const sum = sumOf(props)
  const one = each(picked, cycle)
  const next = state.dayShort(billing.next)
  const ending = !!billing.ending && !changed
  const nameOf = (p: typeof plan) => (p.flat ? text.planWhole(p.name) : text.planSeats(p.name, seats))
  const note = changed || extra ? (sum ? text.from(cycle, next) : text.freeFrom(next))
    : ending ? text.ends(plan.name, next)
      : unpaid ? text.unpaidLine(text.money(unpaid.amount), state.dayShort(unpaid.date))
        : free && !sum ? text.nothingDue : text.nextPayment(next)
  return (
    <div className="flex flex-col text-sm">
      <Reveal open={changed}><Line name={nameOf(plan)} value={text.money(planCost(plan, billing.cycle, seats))} gone /></Reveal>
      <Line key={`${picked.id}-${cycle}`} name={nameOf(picked)} note={one && !picked.flat ? text.each(text.money(one), cycle) : undefined} value={text.money(planCost(picked, cycle, seats))} fresh={changed} gone={ending} />
      <Reveal open={extra > 0}><Line name={text.inviting} value={one && !picked.flat ? `+${text.money(one)}` : text.noCost} fresh /></Reveal>
      {!ending && billing.extras?.map((x) => <Line key={x.id} name={x.name} value={text.money(x.amount)} />)}
      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-dashed border-input pt-3">
        <span className="font-medium">{text.total}</span>
        <Swap className="text-3xl font-semibold tracking-tight tabular-nums">{text.money(sum)}</Swap>
      </div>
      <p aria-live="polite" className={cn("pt-1 text-pretty", unpaid && !changed && !extra && !ending ? "text-destructive" : "text-muted-foreground")}>{note}</p>
    </div>
  )
}

function Line({ name, note, value, gone, fresh }: { name: string; note?: string; value: string; gone?: boolean; fresh?: boolean }) {
  const old = gone && "text-muted-foreground line-through"
  return (
    <div className="flex items-start gap-3 py-1.5 transition duration-350 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
      <div className="min-w-0 flex-1">
        <p className={cn("flex items-center gap-2 font-medium", old)}>{fresh && <span aria-hidden className="size-2 shrink-0 rounded-xs bg-signal transition duration-400 ease-spring starting:scale-0 motion-reduce:transition-none" />}{name}</p>
        {note && !gone && <p className="text-muted-foreground">{note}</p>}
      </div>
      <span className={cn("shrink-0 tabular-nums", old)}>{value}</span>
    </div>
  )
}

/** Below the paper: what pays for it, or the button that makes the change real. A paid plan needs a card first. */
function Foot({ onDone, ...props }: BillProps & { onDone?: () => void }) {
  const { state, draft } = props
  const { text, billing, onCard } = state
  const needsCard = !billing.card && !!onCard && sumOf(props) > 0
  return (
    <div className="flex min-h-16 flex-col justify-center p-2">
      {draft.changed
        ? <Tray note={needsCard ? text.noCard : undefined} failed={draft.failed && text.changeFailed}>
            <Button onClick={() => { draft.undo(); onDone?.() }} disabled={draft.busy}>{text.undo}</Button>
            {needsCard
              ? <Button tone="solid" busy={state.working("card")} onClick={() => void state.card()}>{text.addCard}</Button>
              : <Button tone="solid" busy={draft.busy} onClick={async () => { if (await draft.confirm()) onDone?.() }}>{text.confirm}</Button>}
          </Tray>
        : <PayWith state={state} />}
    </div>
  )
}

function PayWith({ state }: { state: SettingsState }) {
  const { text, billing: { card }, onCard } = state
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-3">
      {/* A small drawing of the card, found by shape before it is read. */}
      <span aria-hidden className={cn("flex h-10 w-16 shrink-0 flex-col justify-between rounded-lg p-1.5 text-xs/none font-semibold", card ? "bg-primary text-primary-foreground" : "border border-dashed border-input")}>
        {card && <><span className="h-1.5 w-2.5 rounded-sm bg-primary-foreground opacity-60" /><span className="self-end tabular-nums">{card.last4}</span></>}
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{card ? text.cardEnding(card.brand, card.last4) : text.noCard}</p>
        <p className="truncate text-muted-foreground">{card ? text.expires(card.expires) : text.noCardNote}</p>
      </div>
      {onCard && <Button busy={state.working("card")} onClick={() => void state.card()}>{card ? text.changeCard : text.addCard}</Button>}
    </div>
  )
}
