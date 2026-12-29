/** A date, a time in milliseconds, or a text like `2027-01-12`. */
export type When = Date | string | number
export type Role = "owner" | "admin" | "member"
/** `invited` has not joined yet. The owner's role cannot be changed here. */
export type Member = { id: string; name: string; email: string; src?: string; role: Role; invited?: boolean }
export type Cycle = "month" | "year"
export type Plan = {
  id: string
  name: string
  /** The price of one month. `year` is what a month comes to when a year is paid at once. Leave it out if there is no yearly price. */
  price: { month: number; year?: number }
  /** The price is for the whole workspace. Without it the price is for each seat. */
  flat?: boolean
  /** The most seats it holds. Leave it out for no limit. */
  seats?: number
  /** What it gives, in a few words. */
  note: string
}
export type Usage = { id: string; name: string; used: number; limit: number; unit?: string }
export type Invoice = { id: string; date: When; amount: number; state: "paid" | "failed" }
export type Billing = {
  planId: string
  cycle: Cycle
  /** The day of the next payment, or the last day of the plan when `ending`. */
  next: When
  /** The plan was cancelled and stops on `next`. */
  ending?: boolean
  /** Leave it out when there is no card yet. */
  card?: { brand: string; last4: string; expires: string }
  usage: Usage[]
  /** Other lines on the next bill, such as a discount (below zero) or an add-on. */
  extras?: { id: string; name: string; amount: number }[]
  /** Newest first. */
  invoices: Invoice[]
}
export type Profile = { name: string; email: string; src?: string }
export type Notice = { id: string; name: string; hint?: string; on: boolean }

/** A plain date means that day where the reader is, not midnight in London. */
export const toDate = (when: When) => (typeof when === "string" && /^\d{4}-\d{2}-\d{2}$/.test(when) ? new Date(`${when}T00:00:00`) : new Date(when))
export const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text)

export const isFree = (plan: Plan) => !plan.price.month
export const fits = (plan: Plan, seats: number) => plan.seats === undefined || seats <= plan.seats
export const cycleOf = (plan: Plan, wanted: Cycle): Cycle => (wanted === "year" && plan.price.year !== undefined ? "year" : "month")
const cents = (n: number) => Math.round(n * 100) / 100
/** What one seat, or the whole plan when it is flat, costs on one bill. */
export const each = (plan: Plan, cycle: Cycle) => cents(cycleOf(plan, cycle) === "year" ? plan.price.year! * 12 : plan.price.month)
export const planCost = (plan: Plan, cycle: Cycle, seats: number) => cents(each(plan, cycle) * (plan.flat ? 1 : seats))
/** How many percent paying yearly saves. */
export const saved = (plan: Plan) => (plan.price.year === undefined || isFree(plan) ? 0 : Math.floor((1 - plan.price.year / plan.price.month) * 100 + 1e-9))
/** Seats count as something used too, when the plan has a limit. */
export const uses = (billing: Billing, plan: Plan, seats: number, name: string): Usage[] => [...(plan.seats === undefined ? [] : [{ id: "seats", name, used: seats, limit: plan.seats }]), ...billing.usage]
