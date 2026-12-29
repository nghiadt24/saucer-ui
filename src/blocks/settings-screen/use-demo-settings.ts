import { useState } from "react"
import { useInBrowser } from "@/lib/use-in-browser"
import type { Billing, Cycle, Invoice, Member, Notice, Plan, Profile, Role } from "./settings"

const plans: Plan[] = [
  { id: "free", name: "Free", price: { month: 0 }, seats: 3, note: "Up to 3 people" },
  { id: "team", name: "Team", price: { month: 12, year: 10 }, seats: 20, note: "Shared projects, 200 GB" },
  { id: "studio", name: "Studio", price: { month: 24, year: 20 }, note: "Client access, 2 TB" },
]
const people = ["Maya Lindqvist", "Tom Okafor", "Priya Raman", "Jonas Weber", "Alessandra Montgomery-Fitzgerald", "Leo Tanaka"]
export const demoMembers = people.map((name, i): Member => ({ id: `m${i}`, name, email: `${name.split(" ")[0].toLowerCase()}@example.com`, role: i === 0 ? "owner" : i === 1 ? "admin" : "member", invited: i === 5 }))
const notices: Notice[] = [
  { id: "comments", name: "Comments and mentions", on: true },
  { id: "joins", name: "New members", on: true },
  { id: "bills", name: "Invoices", on: true },
  { id: "digest", name: "Weekly summary", hint: "Every Monday morning", on: false },
]
/** The sample dates count back from today, so call it in the browser and not at build time. */
export function makeBilling(): Billing {
  const now = new Date()
  const on = (months: number) => new Date(now.getFullYear(), now.getMonth() + months, 12)
  const first = now.getDate() < 12 ? 0 : 1
  return {
    planId: "team", cycle: "month", next: on(first), card: { brand: "Visa", last4: "4242", expires: `08/${(now.getFullYear() + 3) % 100}` },
    usage: [{ id: "storage", name: "Storage", used: 148, limit: 200, unit: "GB" }, { id: "credits", name: "AI credits", used: 4640, limit: 5000 }],
    invoices: Array.from({ length: 9 }, (_, i): Invoice => ({ id: `i${i}`, date: on(first - 1 - i), amount: i < 4 ? 72 : i < 7 ? 60 : 48, state: "paid" })),
  }
}
const limits: Record<string, [number, number]> = { free: [5, 200], team: [200, 5000], studio: [2000, 20000] }
const wait = (ms = 700) => new Promise((done) => setTimeout(done, ms))

/** Shown for the moment before the browser has the page. */
const blank: Billing = { planId: "team", cycle: "month", next: 0, usage: [], invoices: [] }

/** Keeps everything in memory so the screen works right away. Replace each function with your API call. */
export function useDemoSettings(start?: { billing: Billing; members: Member[] }) {
  const live = useInBrowser()
  const [ready, setReady] = useState(!!start)
  const [profile, setProfile] = useState<Profile>({ name: demoMembers[0].name, email: demoMembers[0].email })
  const [members, setMembers] = useState(start?.members ?? demoMembers)
  const [mail, setMail] = useState(notices)
  const [bill, setBill] = useState(start?.billing ?? blank)
  if (live && !ready) {
    setReady(true)
    setBill(makeBilling())
  }
  const patch = (next: Partial<Billing>) => setBill((now) => ({ ...now, ...next }))
  const change = (id: string, next: Partial<Member>) => setMembers((now) => now.map((m) => (m.id === id ? { ...m, ...next } : m)))
  return {
    workspace: "Northlight", plans, profile, members, notices: mail, billing: bill, status: ready ? "ready" as const : "loading" as const,
    onProfile: async (next: Profile) => { await wait(); setProfile(next); change(demoMembers[0].id, next) },
    onInvite: async (email: string) => { await wait(); setMembers((now) => [...now, { id: crypto.randomUUID(), name: email, email, role: "member", invited: true }]) },
    onRole: async (m: Member, role: Role) => { await wait(); change(m.id, { role }) },
    onRemove: async (m: Member) => { await wait(); setMembers((now) => now.filter((x) => x.id !== m.id)) },
    onNotice: async (n: Notice, on: boolean) => { await wait(); setMail((now) => now.map((x) => (x.id === n.id ? { ...x, on } : x))) },
    onPlan: async (plan: Plan, cycle: Cycle) => {
      await wait()
      const [storage, credits] = limits[plan.id]
      setBill((now) => ({ ...now, planId: plan.id, cycle, ending: false, usage: now.usage.map((u) => ({ ...u, limit: u.id === "storage" ? storage : credits })) }))
    },
    onCancel: async () => { await wait(); patch({ ending: true }) },
    onResume: async () => { await wait(); patch({ ending: false }) },
    onPay: async (i: Invoice) => { await wait(1000); setBill((now) => ({ ...now, invoices: now.invoices.map((x) => (x.id === i.id ? { ...x, state: "paid" } : x)) })) },
    onCard: async () => { await wait(); patch({ card: { brand: "Mastercard", last4: "1881", expires: "03/30" } }) },
    onDownload: async () => { await wait() },
    // Nothing to delete in a demo. Send the person somewhere else here.
    onDelete: async () => { await wait() },
  }
}
