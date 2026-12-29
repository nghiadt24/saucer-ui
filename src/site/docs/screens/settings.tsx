"use client"

import { useCallback, useEffect, useState } from "react"
import type { Billing, Member, Plan, Profile, Role } from "@/blocks/settings-screen/settings"
import { SettingsScreen } from "@/blocks/settings-screen/settings-screen"
import { Toaster } from "@/components/toast/toast"

// What the server sends. Yours will differ: turn it into what the screen takes in one place, here `read`.
type Person = { uid: string; fullName: string | null; mail: string; access: "OWNER" | "ADMIN" | "EDITOR"; acceptedAt: string | null }
type Server = {
  workspace: { name: string }
  me: Person
  people: Person[]
  subscription: { tier: string; interval: "month" | "year"; periodEnd: string; cancelAtPeriodEnd: boolean }
  card: { brand: string; last4: string; month: number; year: number } | null
  storage: { usedGb: number; limitGb: number }
  bills: { number: string; cents: number; issuedOn: string; status: "paid" | "waiting" | "past_due"; pdf: string }[]
}

const plans: Plan[] = [
  { id: "starter", name: "Starter", price: { month: 0 }, seats: 2, note: "For trying it out" },
  { id: "growth", name: "Growth", price: { month: 15, year: 12 }, seats: 25, note: "For a team" },
  { id: "scale", name: "Scale", price: { month: 29, year: 24 }, note: "No limit on people" },
]
const roles: Record<Person["access"], Role> = { OWNER: "owner", ADMIN: "admin", EDITOR: "member" }
const access = { owner: "OWNER", admin: "ADMIN", member: "EDITOR" }

const toMember = (p: Person): Member => ({ id: p.uid, name: p.fullName ?? p.mail, email: p.mail, role: roles[p.access], invited: !p.acceptedAt })
function read(s: Server) {
  const billing: Billing = {
    planId: s.subscription.tier, cycle: s.subscription.interval, next: s.subscription.periodEnd, ending: s.subscription.cancelAtPeriodEnd,
    card: s.card ? { brand: s.card.brand, last4: s.card.last4, expires: `${String(s.card.month).padStart(2, "0")}/${s.card.year % 100}` } : undefined,
    usage: [{ id: "storage", name: "Storage", used: s.storage.usedGb, limit: s.storage.limitGb, unit: "GB" }],
    // A bill that is only waiting is not a problem, so it is left out.
    invoices: s.bills.filter((b) => b.status !== "waiting").map((b) => ({ id: b.number, date: b.issuedOn, amount: b.cents / 100, state: b.status === "paid" ? "paid" : "failed" })),
  }
  const me = toMember(s.me)
  return { workspace: s.workspace.name, profile: { name: me.name, email: me.email }, role: me.role, members: s.people.map(toMember), billing, files: new Map(s.bills.map((b) => [b.number, b.pdf])) }
}

async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const answer = await fetch(`/api/${path}`, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
  // Rejecting is what makes the screen report a failure and offer to try again.
  if (!answer.ok) throw new Error(`${path} answered ${answer.status}`)
  return answer.json()
}

export function SettingsPage() {
  return <Toaster><div className="h-dvh"><Settings /></div></Toaster>
}

function Settings() {
  const [data, setData] = useState<ReturnType<typeof read> | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(() => api<Server>("settings").then((s) => { setData(read(s)); setFailed(false) }), [])
  const start = useCallback(() => load().catch(() => setFailed(true)), [load])
  useEffect(() => { void start() }, [start])

  /** Send a change, then read everything again, so the bill always says what the server says. */
  const send = async (path: string, method: string, body?: unknown) => { await api(path, method, body); await load() }
  /** The payment provider has its own page for cards. This one is told where to come back to. */
  const openPortal = async () => { const { url } = await api<{ url: string }>("billing/portal", "POST", { back: location.href }); location.assign(url) }

  const canManage = data?.role !== "member"
  return (
    <SettingsScreen
      plans={plans} status={failed ? "failed" : data ? "ready" : "loading"} onRetry={() => { setFailed(false); void start() }}
      workspace={data?.workspace ?? ""} profile={data?.profile ?? { name: "", email: "" }} members={data?.members ?? []}
      billing={data?.billing ?? { planId: "starter", cycle: "month", next: 0, usage: [], invoices: [] }}
      onProfile={(p: Profile) => send("me", "PATCH", { fullName: p.name, mail: p.email })}
      onDownload={(i) => { window.open(data?.files.get(i.id), "_blank", "noopener") }}
      // People who may not change the workspace get no buttons for it. There is no `notices`, so there is no email section.
      {...(canManage && {
        onInvite: (email) => send("people", "POST", { mail: email, access: "EDITOR" }),
        onRole: (m, role) => send(`people/${m.id}`, "PATCH", { access: access[role] }),
        onRemove: (m) => send(`people/${m.id}`, "DELETE"),
        onPlan: (plan, cycle) => send("subscription", "PUT", { tier: plan.id, interval: cycle }),
        onCancel: () => send("subscription", "PATCH", { cancelAtPeriodEnd: true }),
        onResume: () => send("subscription", "PATCH", { cancelAtPeriodEnd: false }),
        onPay: (i) => send(`bills/${i.id}/pay`, "POST"),
        onCard: openPortal,
      })}
      {...(data?.role === "owner" && { onDelete: async () => { await api("workspace", "DELETE"); location.assign("/") } })}
      text={{ money: (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n) }}
    />
  )
}
