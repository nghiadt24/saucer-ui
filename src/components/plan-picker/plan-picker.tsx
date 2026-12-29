import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Check, CircleAlert } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { Button } from "@/components/button/button"
import { useShake } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { usePlans, type Cycle } from "./use-plans"

export type { Cycle }
/** Shown as it is written, so it can be "$16", "390.000 ₫", "Free" or "Let's talk". */
export type PlanPrice = {
  amount: string
  /** Beside the amount, such as "a month". */
  per?: string
  /** Under the amount, such as "$192 paid once a year". */
  note?: string
}
export type Plan = {
  id: string
  name: string
  /** Who it is for, in one line. */
  note?: string
  /** One price, or one for each way to pay. */
  price: PlanPrice | Record<Cycle, PlanPrice>
  /** Replaces the words on the button, such as "Talk to us". */
  action?: string
}
/** One thing the plans differ in. For each plan id: an amount, or whether it is there. Plans without it leave the line out. */
export type PlanFeature = { name: string; in: Record<string, string | boolean> }

export type PlanPickerProps = {
  /** Name of the group, for screen readers. */
  label: string
  /** The lowest plan first. */
  plans: Plan[]
  features: PlanFeature[]
  /** Id of the plan people have now. Its button is locked. */
  current?: string
  /** How they pay for it now. The other way to pay then unlocks their own plan. */
  currentCycle?: Cycle
  /** The plan you suggest, and a few words that say who it suits. */
  suggested?: { id: string; label: string }
  /** What paying yearly saves, such as "Save 20%". */
  saving?: string
  cycle?: Cycle
  defaultCycle?: Cycle
  onCycleChange?: (cycle: Cycle) => void
  /** Return a promise and the button waits for it. If it rejects, the card says so and nothing else changes. */
  onChoose?: (id: string, cycle: Cycle) => void | Promise<unknown>
  className?: string
}

/** By the number of plans, so no row ever ends with one card alone. */
const rows = ["", "max-w-sm", "max-w-3xl @md:grid-cols-2", "@xl:grid-cols-3", "@md:grid-cols-2 @4xl:grid-cols-4"]

/** Each plan is a sheet on its own tray. Names, prices, lists and buttons line up across a row. */
export function PlanPicker(props: PlanPickerProps) {
  const { label, plans, saving, className } = props
  const state = usePlans(props)
  return (
    <section aria-label={label} className={cn("@container min-w-0", className)}>
      <div className="flex flex-col items-center gap-5">
        {state.twoWays && <CycleTrack value={state.cycle} onChange={state.setCycle} saving={saving} disabled={!!state.busy} />}
        <ul className={cn("grid w-full gap-4", rows[plans.length] ?? "grid-cols-[repeat(auto-fit,minmax(min(100%,--spacing(52)),1fr))]")}>
          {plans.map((plan) => <Card key={plan.id} plan={plan} props={props} state={state} />)}
        </ul>
      </div>
    </section>
  )
}

function Card({ plan, props: { plans, features, current }, state }: { plan: Plan; props: PlanPickerProps; state: ReturnType<typeof usePlans> }) {
  const words = useWords()
  const tray = useRef<HTMLDivElement>(null)
  const failed = state.failed === plan.id
  useShake(tray, failed)
  const price = state.price(plan)
  const notes = "month" in plan.price ? [plan.price.month.note, plan.price.year.note] : [plan.price.note]
  const special = plan.id === current ? words.yourPlan : state.suggestion(plan.id)
  return (
    <li className="row-span-4 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-tray border bg-muted p-1">
      <div className="row-span-3 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-field bg-card px-4 text-card-foreground shadow-1 @3xl:px-5">
        <div className="min-w-0 pt-5">
          <h3 className="font-semibold wrap-break-word">{plan.name}</h3>
          <p className={cn("pt-1 text-sm text-pretty", special ? "font-medium" : "text-muted-foreground")}>{special ?? plan.note}</p>
        </div>
        <div className="min-w-0 py-5">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <Swap className={cn("text-2xl font-semibold tracking-tight tabular-nums", plans.length > 3 ? "@6xl:text-3xl" : "@3xl:text-3xl")}>{price.amount}</Swap>
            {price.per && <span className="text-sm text-muted-foreground">{price.per}</span>}
          </p>
          {/* Keeps the room its longest text needs, so changing how to pay moves nothing. */}
          <p className="grid min-h-5 text-sm text-pretty text-muted-foreground *:col-start-1 *:row-start-1">
            {notes.map((note, i) => <span key={i} aria-hidden className="invisible">{note}</span>)}
            {price.note && <Swap>{price.note}</Swap>}
          </p>
        </div>
        <ul className="flex min-w-0 flex-col gap-2.5 border-t pt-4 pb-5 text-sm">
          {features.filter((f) => f.in[plan.id]).map((f) => (
            <li key={f.name} className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={2.25} />
              <span className="min-w-0 flex-1 text-pretty wrap-break-word">{f.name}</span>
              {typeof f.in[plan.id] === "string" && <span className="min-w-0 text-end font-semibold wrap-break-word tabular-nums">{f.in[plan.id]}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div ref={tray} className="min-w-0 p-1 pt-2">
        <Button tone={plan.id === state.main ? "solid" : "plain"} disabled={state.locked(plan.id)} busy={state.busy === plan.id} onClick={() => void state.choose(plan.id)} className="h-auto min-h-10 w-full px-2 py-2 whitespace-normal">{state.say(plan)}</Button>
        <div aria-live="polite">
          <Reveal open={failed}><p className="flex gap-2 px-2 pt-2 pb-1 text-sm text-pretty text-destructive"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{words.failed}</p></Reveal>
        </div>
      </div>
    </li>
  )
}

/** Text that was swapped for another rises into place. */
const Swap = ({ children, className }: { children: string; className?: string }) => <span key={children} className={cn("inline-block transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none", className)}>{children}</span>

/** Monthly or yearly. The marker stretches towards the one that was pressed, like the track in Tabs. */
function CycleTrack({ value, onChange, saving, disabled }: { value: Cycle; onChange: (cycle: Cycle) => void; saving?: string; disabled?: boolean }) {
  const words = useWords()
  const row = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState<{ left: number; right: number }>()
  useLayoutEffect(() => {
    const el = row.current!
    const measure = () => {
      const on = el.querySelector<HTMLElement>("[data-on]")!
      const left = on.offsetLeft, right = el.clientWidth - left - on.offsetWidth
      setSpot((was) => (was?.left === left && was.right === right ? was : { left, right }))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [value])
  return (
    <div className="w-fit max-w-full rounded-control border bg-muted p-0.75">
      <RadioGroup ref={row} aria-label={words.payEvery} value={value} onValueChange={(next) => onChange(next as Cycle)} disabled={disabled} className="relative flex">
        {spot && <span aria-hidden style={spot} className={cn("absolute inset-y-0 rounded-lg border bg-card shadow-1 [transition-property:left,right] ease-pop motion-reduce:transition-none", value === "month" ? "[transition-duration:240ms,440ms]" : "[transition-duration:440ms,240ms]")} />}
        {(["month", "year"] as const).map((id) => (
          <label key={id} data-on={id === value || undefined} className={cn("relative flex min-h-8 min-w-0 flex-auto flex-wrap items-center justify-center gap-x-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 has-focus-visible:ring-2 has-focus-visible:ring-ring data-on:text-foreground motion-reduce:transition-none pointer-coarse:min-h-10", disabled ? "cursor-not-allowed" : "cursor-pointer hover:text-foreground")}>
            <Radio.Root value={id} className="absolute inset-0 cursor-[inherit] outline-none" />
            {id === "month" ? words.monthly : words.yearly}
            {id === "year" && saving && <span className="font-normal text-success">{saving}</span>}
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
