import type { ChartChange, ChartFormat, ChartPart, ChartSeries } from "@/components/chart/chart"
import { addDays, DAY_ONLY, say, type DateRange } from "@/components/date-picker/dates"

/** One number at the top. Without `values` it is still loading. */
export type Metric = {
  id: string
  name: string
  /** One value per label. Null means nothing was measured. */
  values?: (number | null)[]
  /** The same number of days just before this period. Leave it out when there is nothing fair to compare with. */
  before?: (number | null)[]
  /** What the number says: everything added up, or the average. Use average for rates, speed and people per day. */
  whole?: "sum" | "average"
  /** Whether more is good or bad news. Leave it out for no colour. */
  more?: "good" | "bad"
  /** Such as { style: "currency", currency: "USD" }. */
  format?: ChartFormat
}

/** The large chart. Without `series` it is still loading. */
export type Trend = { title: string; kind?: "line" | "bar"; series?: ChartSeries[]; whole?: "sum" | "average" | "last"; format?: ChartFormat }

/** How a total splits up. Without `parts` it is still loading. */
export type Split = { title: string; parts?: ChartPart[]; format?: ChartFormat }

export type TopRow = {
  id: string
  name: string
  value: number
  /** A picture. Without one the initials show, if `faces` is on. */
  src?: string
  /** Turns the name into a link. */
  href?: string
}

/** Who or what comes first. Without `rows` it is still loading. */
export type Top = {
  title: string
  rows?: TopRow[]
  /** What everyone together comes to. With it, each row says its share. */
  total?: number
  /** The names of the two columns, such as "Person" and "Cost". */
  columns: [name: string, value: string]
  /** Shows a face or initials before each name. */
  faces?: boolean
  format?: ChartFormat
}

export type Block = "metrics" | "trend" | "split" | "top"

/** Every day of a period, as "2027-01-05". */
export function eachDay(range: DateRange) {
  const days: string[] = []
  for (let day = range.from; day <= range.to; day = addDays(day, 1)) days.push(day)
  return days
}
/** The period of the same length that ends the day before this one starts. */
export const periodBefore = (range: DateRange): DateRange => ({ from: addDays(range.from, -eachDay(range).length), to: addDays(range.from, -1) })
/** Short names for the axis, such as "Jan 5". */
export const dayNames = (days: string[], locale = "en-US") => days.map((day) => say(day, locale, DAY_ONLY))

function whole(metric: Metric, values: (number | null)[]) {
  const known = values.filter((v) => v !== null)
  const sum = known.reduce((all, v) => all + v, 0)
  return known.length ? (metric.whole === "average" ? sum / known.length : sum) : null
}

/** How a metric moved. A day that is still running is left out on both sides, or every morning would look like a fall. */
export function change(metric: Metric, running: boolean, say: { more: (share: string) => string; less: (share: string) => string }, locale: string): ChartChange | undefined {
  const cut = (values: (number | null)[]) => (running ? values.slice(0, -1) : values)
  const now = metric.values && whole(metric, cut(metric.values)), old = metric.before && whole(metric, cut(metric.before))
  if (now == null || !old) return
  const moved = (now - old) / Math.abs(old)
  if (Math.abs(moved) < 0.005) return
  const up = moved > 0
  return { up, text: say[up ? "more" : "less"](Math.abs(moved).toLocaleString(locale, { style: "percent", maximumFractionDigits: 0 })), good: metric.more && (metric.more === "good") === up }
}
