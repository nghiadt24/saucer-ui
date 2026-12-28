"use client"

import { useCallback, useEffect, useState } from "react"
import type { Customer, CustomerState } from "@/blocks/customers-screen/customer"
import { CustomersScreen } from "@/blocks/customers-screen/customers-screen"
import { Toaster } from "@/components/toast/toast"

// What the server sends. Yours will differ: turn it into `Customer` in one place, here `toCustomer`.
type Row = { uid: string; company: string; mail: string; tier: string; status: "trialing" | "paying" | "past_due" | "gone"; signedUpAt: string; lifetimeCents: number }
type Bill = { number: string; cents: number; issuedOn: string; dueOn: string; settled: boolean }

const states: Record<Row["status"], CustomerState> = { trialing: "trial", paying: "active", past_due: "late", gone: "ended" }
const toCustomer = (r: Row): Customer => ({ id: r.uid, name: r.company, email: r.mail, plan: r.tier, state: states[r.status], since: r.signedUpAt, paid: r.lifetimeCents / 100 })
/** The form sends a name and an email. This is the way back to what the server calls them. */
const toRow = (f: { name: string; email: string }) => ({ company: f.name, mail: f.email })

async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const answer = await fetch(`/api/${path}`, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
  // Rejecting is what makes the screen report a failure and offer to try again.
  if (!answer.ok) throw new Error(`${path} answered ${answer.status}`)
  return answer.json()
}

export function CustomersPage() {
  return <Toaster><div className="h-dvh"><Customers /></div></Toaster>
}

function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [status, setStatus] = useState<"ready" | "loading" | "failed">("loading")
  const [openId, setOpenId] = useState<string | null>(null)
  const change = (id: string, next: Partial<Customer>) => setCustomers((all) => all.map((c) => (c.id === id ? { ...c, ...next } : c)))
  const load = useCallback(() => api<Row[]>("customers").then((rows) => { setCustomers(rows.map(toCustomer)); setStatus("ready") }, () => setStatus("failed")), [])
  useEffect(() => { void load() }, [load])

  return (
    <CustomersScreen
      customers={customers} status={status} openId={openId} onOpenChange={setOpenId}
      onRetry={() => { setStatus("loading"); void load() }}
      // The list came without invoices, so they are fetched when a customer is opened.
      onLoad={(c) => {
        change(c.id, { failed: false })
        api<Bill[]>(`customers/${c.id}/invoices`).then(
          (bills) => change(c.id, { invoices: bills.map((b) => ({ id: b.number, name: b.number, amount: b.cents / 100, date: b.issuedOn, state: b.settled ? "paid" : new Date(`${b.dueOn}T23:59`) < new Date() ? "late" : "due" })) }),
          () => change(c.id, { failed: true }),
        )
      }}
      onCreate={async (fields) => { const row = await api<Row>("customers", "POST", toRow(fields)); setCustomers((all) => [toCustomer(row), ...all]) }}
      onEdit={async (c, fields) => { await api(`customers/${c.id}`, "PATCH", toRow(fields)); change(c.id, fields) }}
      // This server archives instead of deleting. There is no `onExport`, so there is no Export button.
      archive
      onRemove={async (gone) => { await api("customers/archive", "POST", { ids: gone.map((c) => c.id) }); setCustomers((all) => all.filter((c) => !gone.some((g) => g.id === c.id))) }}
      onRemind={(c) => api(`customers/${c.id}/remind`, "POST")}
      text={{ name: "Company", money: (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n) }}
    />
  )
}
