export type InvoiceState = "paid" | "due" | "late"
/** A `Date`, a timestamp or ISO text. Text without a time, such as `2026-12-01`, is that day where the reader is. */
export type When = string | number | Date
/** `amount` is in whole units, such as dollars. Divide cents by 100. */
export type Invoice = { id: string; name: string; amount: number; date: When; state: InvoiceState }
/** To add a state, add it here, to `tones` in customer-details.tsx and to `states` in text.ts. TypeScript points at both. */
export type CustomerState = "trial" | "active" | "late" | "ended"
export type Customer = {
  id: string
  name: string
  email: string
  /** Left out, its row is hidden. */
  phone?: string
  src?: string
  /** Plan name, as it should be read. */
  plan: string
  state: CustomerState
  since: When
  /** Left out means not loaded. The screen calls `onLoad` when the customer is opened. Without `onLoad` the group is hidden. */
  invoices?: Invoice[]
  /** The invoices could not be loaded. */
  failed?: boolean
  /** Totals the server already knows. Left out, they are added up from `invoices`. */
  paid?: number
  owed?: number
  /** Newest first. Left out or empty, the group is hidden. */
  events?: { id: string; text: string; at: When }[]
}

const sum = (c: Customer, ...states: InvoiceState[]) => c.invoices?.reduce((all, i) => (states.includes(i.state) ? all + i.amount : all), 0)
/** Undefined when neither the total nor the invoices are known. */
export const paid = (c: Customer) => c.paid ?? sum(c, "paid")
export const owed = (c: Customer) => c.owed ?? sum(c, "due", "late")
export const late = (c: Customer) => c.state === "late" || !!sum(c, "late")
export const toDate = (when: When) => new Date(typeof when === "string" && /^\d{4}-\d{2}-\d{2}$/.test(when) ? `${when}T00:00` : when)
