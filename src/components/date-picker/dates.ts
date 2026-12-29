/** Days are plain text such as "2027-01-05", so no time zone can move them. All sums run in UTC. */
export type DateRange = { from: string; to: string }
/** What the calendar shows while a range is being picked: the first day may still be alone. */
export type Span = { from: string | null; to: string | null }

const utc = (day: string) => new Date(`${day}T00:00:00Z`)
const text = (date: Date) => date.toISOString().slice(0, 10)

/** Takes "2027-01-05" and also a full timestamp from a server. Anything else counts as nothing picked. */
export function clean(day: string | null | undefined) {
  const short = day?.slice(0, 10) ?? ""
  return /^\d{4}-\d{2}-\d{2}$/.test(short) && !Number.isNaN(utc(short).getTime()) ? text(utc(short)) : null
}
export const addDays = (day: string, n: number) => { const d = utc(day); d.setUTCDate(d.getUTCDate() + n); return text(d) }
/** Jan 31 plus one month is Feb 28, not Mar 3. */
export function addMonths(day: string, n: number) {
  const d = utc(day)
  const wanted = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  d.setUTCDate(Math.min(wanted, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()))
  return text(d)
}
export const firstOf = (day: string) => `${day.slice(0, 7)}-01`
export const weekday = (day: string) => utc(day).getUTCDay()
/** Today where the person is. Only call it in the browser. */
export function today() {
  const now = new Date()
  return text(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())))
}
export const allowed = (day: string, min?: string, max?: string) => (!min || day >= min) && (!max || day <= max)
export const within = (day: string, min?: string, max?: string) => (min && day < min ? min : max && day > max ? max : day)

const formats = new Map<string, Intl.DateTimeFormat>()
/** Writes a day the way the language does. */
export function say(day: string, locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options)
  if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }))
  const said = formats.get(key)!.format(utc(day))
  return said.charAt(0).toLocaleUpperCase(locale) + said.slice(1)
}
export const DAY = { month: "short", day: "numeric", year: "numeric" } as const
export const DAY_ONLY = { month: "short", day: "numeric" } as const
export const DAY_LONG = { weekday: "long", month: "long", day: "numeric", year: "numeric" } as const
export const MONTH = { month: "long", year: "numeric" } as const
