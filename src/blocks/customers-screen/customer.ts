export type InvoiceState = "paid" | "due" | "late"
export type Invoice = { id: string; name: string; amount: number; date: string | number | Date; state: InvoiceState }
export type CustomerState = "active" | "late" | "ended"
export type Customer = {
  id: string
  name: string
  email: string
  phone?: string
  src?: string
  /** Plan name, kept as the app defines it. */
  plan: string
  state: CustomerState
  since: string | number | Date
  invoices: Invoice[]
  /** Newest first. */
  events?: { id: string; text: string; at: string | number | Date }[]
}

const sum = (c: Customer, ...states: InvoiceState[]) => c.invoices.reduce((all, i) => (states.includes(i.state) ? all + i.amount : all), 0)
export const paid = (c: Customer) => sum(c, "paid")
export const owed = (c: Customer) => sum(c, "due", "late")
export const late = (c: Customer) => sum(c, "late")
