import { Archive, Download, Pencil, Trash2, UserPlus } from "lucide-react"
import { useState, type ComponentType } from "react"
import { EmptyState } from "@/components/empty-state/empty-state"
import { covers as c } from "@/preview/covers"
import { Avatar } from "@/components/avatar/avatar"
import { Badge, type BadgeProps } from "@/components/badge/badge"
import type { DataTableProps } from "./data-table"

type Customer = { id: string; name: string; email: string; plan: "free" | "plus" | "team"; state: "on" | "late" | "off"; paid: number }
const plans = { free: "Free", plus: "Plus", team: "Team" }
const statuses: Record<Customer["state"], { name: string; tone: BadgeProps["tone"] }> = { on: { name: "Active", tone: "success" }, late: { name: "Overdue", tone: "danger" }, off: { name: "Stopped", tone: "neutral" } }
const people = ["Nora Whitfield", "Ben Carter", "Liam Novak", "Priya Raman", "Hugo Lindqvist", "Victor Hale", "Daniel Okafor", "Ava Thompson", "Diego Alvarez", "Yara Haddad", "Kenji Mori", "Mia Kowalski", "Bartholomew Fitzgerald-Montgomery and Partners", "Peter Vaughan", "Tessa Brandt", "Elena Petrova", "Marcus Reed", "Sofia Marino", "Lucas Ferreira", "Quentin Doyle", "Clara Jensen", "Owen Pritchard", "Hana Sato"]
const customers: Customer[] = people.map((name, i) => ({
  id: `k${i}`, name, email: `customer${i + 1}@example.com`,
  plan: (["plus", "team", "free"] as const)[(i * 5) % 3], state: (["on", "on", "late", "on", "off"] as const)[(i * 3) % 5],
  paid: [1290, 240, 0, 8600, 79, 415, 12400][(i * 4) % 7],
}))
const money = (n: number) => (n ? `$${n.toLocaleString("en-US")}` : "None yet")

const base: DataTableProps<Customer> = {
  label: "Customers", searchLabel: "Search customers",
  rows: customers,
  pageSize: 6,
  nameOf: (r) => r.name,
  textOf: (r) => `${r.name} ${r.email}`,
  columns: [
    { id: "name", name: "Customer", sort: (r) => r.name, cell: (r) => <span className="flex min-w-0 items-center gap-3"><span className="hidden @md:block"><Avatar name={r.name} /></span><span className="truncate font-medium @xl:text-base">{r.name}</span></span> },
    { id: "state", name: "Status", width: 7.75, sort: (r) => r.state, cell: (r) => <Badge tone={statuses[r.state].tone}>{statuses[r.state].name}</Badge> },
    { id: "plan", name: "Plan", width: 7, roomy: true, sort: (r) => r.plan, cell: (r) => plans[r.plan] },
    { id: "paid", name: "Paid", width: 6.5, end: true, roomy: true, sort: (r) => r.paid || null, cell: (r) => <span className={r.paid ? "" : "text-muted-foreground"}>{money(r.paid)}</span> },
  ],
  filters: [
    { id: "state", name: "Status", column: "state", of: (r) => r.state, options: Object.entries(statuses).map(([id, s]) => ({ id, name: s.name })) },
    { id: "plan", name: "Plan", column: "plan", of: (r) => r.plan, options: Object.entries(plans).map(([id, name]) => ({ id, name })) },
  ],
}
const nothing = () => {}
const bulk = [
  { id: "export", name: "Export", icon: <Download aria-hidden />, onSelect: nothing },
  { id: "archive", name: "Archive", icon: <Archive aria-hidden />, onSelect: nothing },
  { id: "delete", name: "Delete", icon: <Trash2 aria-hidden />, danger: true, warning: "Payment history is lost too.", onSelect: nothing },
]
const actionsOf = (r: Customer) => [
  { id: "edit", name: "Edit details", icon: <Pencil />, onSelect: nothing },
  { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: `The payment history of ${r.email} is lost.`, onSelect: nothing },
]

type Run = { id: string; name: string; cover: string; model: string; state: "done" | "going" | "failed"; credits: number }
const made = { done: { name: "Done", tone: "success" }, going: { name: "Running", tone: "active" }, failed: { name: "Failed", tone: "danger" } } as const
const runs: Run[] = [
  { id: "r1", name: "Tea hills at dawn, a thin mist", cover: c.hills, model: "Image 2", state: "going", credits: 4 },
  { id: "r2", name: "Perfume bottle on wet stone", cover: c.bottles, model: "Image 2", state: "done", credits: 4 },
  { id: "r3", name: "Minimal living room, late sun", cover: c.room, model: "Film 1", state: "failed", credits: 0 },
  { id: "r4", name: "Poster for the autumn fair", cover: c.poster, model: "Text", state: "done", credits: 12 },
]
/** A second use: with pictures, no multiple picking, no pages. */
const history: DataTableProps<Run> = {
  label: "Runs", searchLabel: "Search runs", rows: runs, nameOf: (r) => r.name,
  columns: [
    { id: "name", name: "Run", sort: (r) => r.name, cell: (r) => <span className="flex min-w-0 items-center gap-3"><Avatar name={r.name} src={r.cover} size="medium" /><span className="truncate font-medium @xl:text-base">{r.name}</span></span> },
    { id: "model", name: "Model", width: 6.5, roomy: true, cell: (r) => r.model },
    { id: "state", name: "Status", width: 8, sort: (r) => r.state, cell: (r) => <Badge tone={made[r.state].tone}>{made[r.state].name}</Badge> },
    { id: "credits", name: "Credits", width: 6, end: true, roomy: true, sort: (r) => r.credits, cell: (r) => r.credits },
  ],
  filters: [{ id: "model", name: "Model", column: "model", of: (r) => r.model, options: ["Image 2", "Film 1", "Text"].map((m) => ({ id: m, name: m })) }],
}

export const states = [
  { name: "Three rows picked", props: { ...base, bulk, actionsOf, defaultPicked: ["k0", "k2", "k3"] } },
  { name: "Image runs, no multiple picking", props: history },
  { name: "Loading", props: { ...base, bulk, actionsOf, rows: [], loading: true } },
  { name: "No customers yet", props: { ...base, rows: [], empty: <EmptyState title="No customers yet" note="Customers who sign up will show here." actions={[{ id: "add", name: "Add customer", icon: <UserPlus />, onSelect: nothing }]} /> } },
] as unknown as { name: string; props: Record<string, unknown> }[]

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export function Live({ component: DataTable }: { component: ComponentType<DataTableProps<Customer>> }) {
  const [rows, setRows] = useState(customers)
  const [tried, setTried] = useState(false)
  const drop = (gone: Customer[]) => setRows((now) => now.filter((r) => !gone.includes(r)))
  return (
    <DataTable
      {...base}
      rows={rows}
      bulk={[
        // The first time fails on purpose, to show the error and the retry button.
        { ...bulk[0], onSelect: async () => { await wait(900); if (!tried) { setTried(true); throw new Error("offline") } } },
        { ...bulk[1], onSelect: async (r) => { await wait(700); drop(r) } },
        { ...bulk[2], onSelect: async (r) => { await wait(700); drop(r) } },
      ]}
      actionsOf={(r) => [actionsOf(r)[0], { ...actionsOf(r)[1], onSelect: () => drop([r]) }]}
      empty={<EmptyState title="No customers yet" actions={[{ id: "back", name: "Restore the list", onSelect: () => setRows(customers) }]} />}
    />
  )
}
