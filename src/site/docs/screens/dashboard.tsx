"use client"

import { useCallback, useEffect, useState } from "react"
import { dayNames, eachDay, periodBefore, type Block } from "@/blocks/dashboard-screen/dashboard"
import { DashboardScreen } from "@/blocks/dashboard-screen/dashboard-screen"
import { addDays, today, type DateRange } from "@/components/date-picker/dates"
import { useInBrowser } from "@/lib/use-in-browser"

// What the server sends for one period. Yours will differ: turn it into what the screen takes in one place.
type Day = { date: string; orders: number; cents: number; refunds: number }
type Plans = { id: string; label: string; cents: number }[]
type Buyers = { id: string; name: string | null; cents: number }[]
type Data = { days?: Day[]; before?: Day[]; plans?: Plans; buyers?: Buyers }

const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const

async function get<T>(path: string, range: DateRange, signal?: AbortSignal): Promise<T> {
  const answer = await fetch(`/api/${path}?from=${range.from}&to=${range.to}`, { signal })
  // Rejecting is what makes a block say that it failed.
  if (!answer.ok) throw new Error(`${path} answered ${answer.status}`)
  return answer.json()
}

/** Each block has its own request, so one that fails does not take the others with it. */
const loads: Record<Block, (range: DateRange, signal?: AbortSignal) => Promise<Data>> = {
  metrics: async (range, signal) => ({ before: await get<Day[]>("stats/days", periodBefore(range), signal) }),
  trend: async (range, signal) => ({ days: await get<Day[]>("stats/days", range, signal) }),
  split: async (range, signal) => ({ plans: await get<Plans>("stats/plans", range, signal) }),
  top: async (range, signal) => ({ buyers: await get<Buyers>("stats/buyers", range, signal) }),
}
const blocks = Object.keys(loads) as Block[]

export function DashboardPage() {
  const [range, setRange] = useState<DateRange | null>(null)
  const [shown, setShown] = useState<{ range: DateRange; data: Data; failed: Block[] } | null>(null)
  // Today is only known in the browser, so the first period is set there.
  const live = useInBrowser()
  if (live && !range) setRange({ from: addDays(today(), -29), to: today() })

  useEffect(() => {
    if (!range) return
    // Picking another period stops this one, so a slow answer never replaces a newer one.
    const stop = new AbortController()
    void Promise.allSettled(blocks.map((id) => loads[id](range, stop.signal))).then((answers) => {
      if (stop.signal.aborted) return
      setShown({ range, data: Object.assign({}, ...answers.map((a) => (a.status === "fulfilled" ? a.value : {}))), failed: blocks.filter((_, i) => answers[i].status === "rejected") })
    })
    return () => stop.abort()
  }, [range])

  const retry = useCallback(async (id: Block) => {
    if (!shown) return
    // The numbers need this period and the one before it.
    const more = Object.assign({}, ...(await Promise.all((id === "metrics" ? ["metrics", "trend"] as const : [id]).map((b) => loads[b](shown.range)))))
    setShown((now) => (now?.range === shown.range ? { ...now, data: { ...now.data, ...more }, failed: now.failed.filter((b) => b !== id && !(id === "metrics" && b === "trend")) } : now))
  }, [shown])

  const { days, before, plans, buyers } = shown?.data ?? {}
  // A day without a row had nothing measured. Null leaves a hole, 0 would say that nothing was sold.
  const line = (rows: Day[] | undefined, list: string[], read: (day: Day) => number) => { const by = new Map(rows?.map((d) => [d.date, d])); return rows && list.map((date) => { const day = by.get(date); return day ? read(day) : null }) }
  const list = shown ? eachDay(shown.range) : [], old = shown ? eachDay(periodBefore(shown.range)) : []
  const both = (read: (day: Day) => number) => ({ values: line(days, list, read), before: line(before, old, read) })
  const failed = shown?.failed ?? []
  return (
    <div className="h-dvh">
      <DashboardScreen
        labels={dayNames(list)} running={!!shown && shown.range.to === today()}
        range={range} onRange={setRange} busy={!!shown && shown.range !== range} onRetry={retry}
        // The numbers are made from the same rows as the chart, so they fail together.
        failed={failed.includes("trend") && !failed.includes("metrics") ? [...failed, "metrics"] : failed}
        metrics={[
          { id: "sales", name: "Sales", more: "good", format: dollars, ...both((d) => d.cents / 100) },
          { id: "orders", name: "Orders", more: "good", ...both((d) => d.orders) },
          { id: "refunds", name: "Refunds", more: "bad", ...both((d) => d.refunds) },
        ]}
        trend={{ title: "Sales by day", format: dollars, series: days && [{ id: "sales", name: "Sales", values: line(days, list, (d) => d.cents / 100)! }] }}
        split={{ title: "Sales by plan", format: dollars, parts: plans?.map((p) => ({ id: p.id, name: p.label, value: p.cents / 100 })) }}
        top={{ title: "Best customers", columns: ["Customer", "Spent"], faces: true, format: dollars, rows: buyers?.map((b) => ({ id: b.id, name: b.name ?? "Guest", value: b.cents / 100, href: `/customers/${b.id}` })) }}
      />
    </div>
  )
}
