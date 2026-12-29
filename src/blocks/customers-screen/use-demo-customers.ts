import { useState } from "react"
import { useInBrowser } from "@/lib/use-in-browser"
import type { Customer, CustomerState } from "./customer"

const DAY = 864e5
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
export const demoWords = { pro: "Plus", team: "Team", free: "Free", email: (n: number) => `customer${n}@example.com`, declined: "Card declined", viewed: "Looked at the plans", joined: "Signed up", reminded: "Got a payment reminder" }

const states: CustomerState[] = ["active", "late", "active", "active", "ended"]

/** Builds sample customers from a list of names. `words` is the text in the data, which changes with the language. */
export function makeCustomers(people: string[], words = demoWords): Customer[] {
  const plans = [[words.pro, 79], [words.team, 240], [words.free, 0]] as const
  return people.map((name, i) => {
    const state = states[i % 5]
    const [plan, price] = plans[state === "late" ? i % 2 : i % 3]
    const count = price ? 2 + ((i * 7) % 6) : 0
    const joined = Date.now() - (60 + i * 47 + count * 30) * DAY
    const newest = state === "late" ? "late" : i % 4 === 0 && state === "active" ? "due" : "paid"
    return {
      id: `c${i}`, name, email: words.email(i + 1), phone: i % 4 === 3 ? undefined : `555 01${String(i).padStart(2, "0")}`, plan, state, since: joined,
      invoices: Array.from({ length: count }, (_, n) => ({ id: `${i}-${n}`, name: `INV-${1200 - i * 9 - n}`, amount: price * (1 + ((i + n) % 3)), date: Date.now() - (8 + n * 30 + i) * DAY, state: n ? "paid" : newest })),
      events: [
        ...(state === "late" ? [{ id: "declined", text: words.declined, at: Date.now() - 2 * DAY }] : []),
        ...(price ? [{ id: "viewed", text: words.viewed, at: Date.now() - (6 + i) * DAY }] : []),
        { id: "joined", text: words.joined, at: joined },
      ],
    }
  })
}

const people = ["Ava Thompson", "Noah Bennett", "Mia Alvarez", "Liam Okafor", "Zoe Lindqvist", "Ethan Park", "Isla Moreau", "Lucas Ferreira", "Nora Haddad", "Omar Rahman", "Ruby Castellano", "Northfield Ceramics and Interiors Cooperative", "Theo Nakamura", "Elena Petrova", "Samir Desai", "Clara Hoffmann", "Jonah Mbeki", "Freya Olsen"]

/** Keeps customers in memory so the screen works right away. Replace each function with your API call. */
export function useDemoCustomers(start?: Customer[], words = demoWords) {
  const live = useInBrowser()
  const [customers, setCustomers] = useState(start ?? [])
  const [ready, setReady] = useState(!!start)
  // The sample dates count back from today, so they are made in the browser and not at build time.
  if (live && !ready) {
    setReady(true)
    setCustomers(makeCustomers(people))
  }
  return {
    customers, setCustomers, status: ready ? "ready" as const : "loading" as const,
    onCreate: async (fields: { name: string; email: string }) => {
      await wait(600)
      setCustomers((now) => [{ ...fields, id: crypto.randomUUID(), plan: words.free, state: "active", since: Date.now(), invoices: [] }, ...now])
    },
    onEdit: async (c: Customer, fields: { name: string; email: string }) => {
      await wait(600)
      setCustomers((now) => now.map((o) => (o.id === c.id ? { ...o, ...fields } : o)))
    },
    onRemove: async (gone: Customer[]) => {
      await wait(600)
      setCustomers((now) => now.filter((o) => !gone.some((g) => g.id === o.id)))
    },
    onRemind: async (c: Customer) => {
      await wait(800)
      setCustomers((now) => now.map((o) => (o.id === c.id ? { ...o, events: [{ id: crypto.randomUUID(), text: words.reminded, at: Date.now() }, ...(o.events ?? [])] } : o)))
    },
    onExport: () => wait(700),
  }
}
