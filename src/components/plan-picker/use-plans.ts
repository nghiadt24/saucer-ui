import { useRef, useState } from "react"
import { useWords } from "@/lib/words"
import type { Plan, PlanPickerProps, PlanPrice } from "./plan-picker"

export type Cycle = "month" | "year"

/** Which price shows, what each button says and one request at a time. */
export function usePlans({ plans, current, currentCycle, suggested, cycle: held, defaultCycle = currentCycle ?? "month", onCycleChange, onChoose }: PlanPickerProps) {
  const words = useWords()
  const [inner, setInner] = useState(defaultCycle)
  const [busy, setBusy] = useState("")
  const [failed, setFailed] = useState("")
  const waiting = useRef(false)
  const cycle = held ?? inner
  const place = (id?: string) => plans.findIndex((p) => p.id === id)
  const at = place(current)
  const twoPrices = (p?: Plan) => !!p && "month" in p.price
  /** Same plan, paid the other way. */
  const otherWay = !!currentCycle && currentCycle !== cycle && twoPrices(plans[at])
  /** A plan at or below the one people have is no longer worth suggesting. */
  const fresh = suggested && place(suggested.id) > at ? suggested : undefined

  return {
    cycle, busy, failed,
    twoWays: plans.some(twoPrices),
    /** The one button that stands out: the suggested plan, or the next one up. */
    main: fresh?.id ?? (at < 0 ? undefined : plans[at + 1]?.id),
    suggestion: (id: string) => (fresh?.id === id ? fresh.label : undefined),
    locked: (id: string) => (!!busy && busy !== id) || (id === current && !otherWay),
    price: (p: Plan): PlanPrice => ("month" in p.price ? p.price[cycle] : p.price),
    say: (p: Plan) => {
      if (p.id === current) return otherWay ? (cycle === "year" ? words.payYearly : words.payMonthly) : words.yourPlan
      return p.action ?? (at < 0 ? words.choosePlan : place(p.id) > at ? words.planUp : words.planDown)(p.name)
    },
    setCycle: (next: Cycle) => { setFailed(""); setInner(next); onCycleChange?.(next) },
    choose: async (id: string) => {
      if (waiting.current) return
      setFailed("")
      waiting.current = true
      try {
        const answer = onChoose?.(id, cycle)
        if (answer) { setBusy(id); await answer }
      } catch { setFailed(id) } finally { waiting.current = false; setBusy("") }
    },
  }
}
