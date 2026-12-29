import { useEffect, useRef, useState } from "react"
import { addDays, today, type DateRange } from "@/components/date-picker/dates"
import { useInBrowser } from "@/lib/use-in-browser"
import type { DashboardScreenProps } from "./dashboard-screen"
import { dayNames, eachDay, periodBefore, type Metric } from "./dashboard"

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const
const number = (day: string) => Date.parse(day) / 864e5
/** The same day always gives the same number, whatever the period. */
const noise = (n: number, seed: number) => { const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x) }
const sum = (values: number[]) => values.reduce((all, v) => all + v, 0)
type Names = [name: string, base: number][]

/** Sample numbers for two kinds of app. */
function make(kind: "ai" | "saas", range: DateRange, now: string) {
  const line = (days: string[], seed: number, base: number, grow: number, digits = 0) => days.map((day) => {
    const n = number(day), week = [0.72, 1.02, 1.08, 1.1, 1.06, 0.98, 0.7][new Date(day).getUTCDay()]
    return +(base * (1 + (grow * (n - number(now))) / 100) * week * (0.86 + noise(n, seed) * 0.28) * (day === now ? 0.55 : 1)).toFixed(digits)
  })
  const days = eachDay(range), old = eachDay(periodBefore(range))
  const one = (id: string, name: string, seed: number, base: number, grow: number, rest: Partial<Metric> = {}, digits = 0): Metric => ({ id, name, values: line(days, seed, base, grow, digits), before: line(old, seed, base, grow, digits), ...rest })
  const several = (names: Names, seed: number, grow: number, list = days) => names.map(([name, base], i) => ({ id: name, name, values: line(list, seed + i, base, grow) }))
  // A total is the sum of its parts, so the page never disagrees with itself.
  const total = (id: string, name: string, names: Names, seed: number, grow: number, rest: Partial<Metric>): Metric => {
    const add = (list: string[]) => { const parts = several(names, seed, grow, list); return list.map((_, day) => sum(parts.map((p) => p.values[day]))) }
    return { id, name, values: add(days), before: add(old), ...rest }
  }
  const parts = (names: Names, seed: number, grow: number) => several(names, seed, grow).map((p) => ({ id: p.id, name: p.name, value: sum(p.values) }))
  const first = (names: Names, seed: number, grow: number) => parts(names, seed, grow).sort((a, b) => b.value - a.value)

  if (kind === "saas") {
    const plans: Names = [["Business", 890], ["Team", 590], ["Starter", 240], ["Add-ons", 90]], from: Names = [["Search", 9], ["Friends", 6], ["Ads", 4]]
    const revenue = total("revenue", "Revenue", plans, 40, 0.3, { more: "good", format: usd }), won = total("new", "New customers", from, 50, 0.3, { more: "good" })
    return {
      metrics: [revenue, won, one("left", "Customers lost", 3, 5, 0.4, { more: "bad" }), one("visits", "Visits to pricing", 4, 660, -0.2)],
      // Bars turn into hairlines once there are many days.
      trend: { title: "New customers by source", kind: days.length > 14 ? "line" as const : "bar" as const, series: several(from, 50, 0.3) }, split: { title: "Revenue by plan", parts: parts(plans, 40, 0.3), format: usd },
      top: { title: "Customers who pay most", columns: ["Customer", "Paid"] as [string, string], faces: true, format: usd, total: sum(revenue.values as number[]), rows: first([["Northfield Ceramics", 98], ["Clara Hoffmann", 81], ["Harbor Dental", 66], ["Omar Rahman", 52], ["Studio Lindqvist", 43]], 60, 0.3) },
    }
  }
  const kinds: Names = [["Chat", 2900], ["Images", 1450], ["Voice", 520]], models: Names = [["Large model", 64], ["Small model", 34], ["Image model", 24], ["Speech model", 11], ["Embeddings", 4]]
  const cost = total("cost", "Cost", models, 40, 0.4, { more: "bad", format: usd })
  return {
    metrics: [total("runs", "Runs", kinds, 30, 0.4, {}), cost, one("failed", "Failed runs", 7, 0.015, -0.3, { whole: "average", more: "bad", format: { style: "percent", maximumFractionDigits: 1 } }, 4), one("people", "People each day", 8, 170, 0.3, { whole: "average", more: "good", format: { maximumFractionDigits: 0 } })],
    trend: { title: "Runs by kind", series: several(kinds, 30, 0.4) }, split: { title: "Cost by model", parts: parts(models, 40, 0.4), format: usd },
    top: { title: "Who spends most", columns: ["Person", "Cost"] as [string, string], faces: true, format: usd, total: sum(cost.values as number[]), rows: first([["Mia Alvarez", 19], ["Ethan Park", 15], ["Freya Olsen", 11], ["Samir Desai", 8], ["Isla Moreau", 5]], 60, 0.4) },
  }
}

const blank = { labels: [], metrics: ["Runs", "Cost", "Failed runs", "People each day"].map((name) => ({ id: name, name })), trend: { title: "Runs by kind" }, split: { title: "Cost by model" }, top: { title: "Who spends most", columns: ["Person", "Cost"] as [string, string], faces: true } }

/** Makes up numbers in memory so the screen works right away. Replace it with your own request. */
export function useDemoDashboard(kind: "ai" | "saas" = "ai"): DashboardScreenProps {
  const live = useInBrowser()
  const [now, setNow] = useState("")
  const [range, setRange] = useState<DateRange | null>(null)
  const [shown, setShown] = useState<DateRange | null>(null)
  // The sample days count back from today, which is only known in the browser.
  if (live && !now) {
    const day = today(), month = { from: addDays(day, -29), to: day }
    setNow(day)
    setRange(month)
    setShown(month)
  }
  // Only the last period asked for may answer. A slow answer to an earlier one is dropped.
  const last = useRef(0)
  useEffect(() => {
    const ask = ++last.current
    const timer = setTimeout(() => { if (ask === last.current) setShown(range) }, 500)
    return () => clearTimeout(timer)
  }, [range])
  const period = { range, onRange: setRange, max: now || undefined, busy: range !== shown }
  if (!shown) return { ...blank, ...period }
  return { ...make(kind, shown, now), labels: dayNames(eachDay(shown)), running: shown.to === now, ...period }
}
