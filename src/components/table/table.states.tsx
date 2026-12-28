import { Badge } from "@/components/badge/badge"
import { Avatar } from "@/components/avatar/avatar"
import type { TableProps } from "./table"

type Member = { id: string; name: string; role: string; joined: string }
type Invoice = { id: string; month: string; paid: boolean; total: string }

const members: TableProps<Member> = {
  label: "People on the team",
  rows: [
    { id: "1", name: "Nora Whitfield", role: "Team owner", joined: "Mar 12, 2026" },
    { id: "2", name: "Ben Carter", role: "Can edit", joined: "Jun 2, 2026" },
    { id: "3", name: "Bartholomew Fitzgerald-Montgomery and Partners", role: "View only", joined: "Nov 19, 2026" },
  ],
  columns: [
    { id: "name", name: "Name", cell: (r) => <span className="flex min-w-0 items-center gap-3"><Avatar name={r.name} /><span className="truncate font-medium">{r.name}</span></span> },
    { id: "role", name: "Role", width: 7, cell: (r) => r.role },
    { id: "joined", name: "Joined", width: 8, end: true, roomy: true, cell: (r) => r.joined },
  ],
}
/** A second use: amounts aligned right, with a foot row. */
const invoices: TableProps<Invoice> = {
  label: "Invoices",
  rows: [
    { id: "1", month: "December", paid: false, total: "$49" },
    { id: "2", month: "November", paid: true, total: "$49" },
    { id: "3", month: "October", paid: true, total: "$1,240" },
  ],
  columns: [
    { id: "month", name: "Period", cell: (r) => <span className="font-medium">{r.month}</span> },
    { id: "paid", name: "Status", width: 8, cell: (r) => <Badge tone={r.paid ? "success" : "danger"}>{r.paid ? "Paid" : "Overdue"}</Badge> },
    { id: "total", name: "Amount", width: 6, end: true, cell: (r) => r.total },
  ],
  foot: <p className="flex h-12 items-center justify-between px-4 text-sm"><span className="text-muted-foreground">Total for three months</span><span className="font-medium tabular-nums">$1,398</span></p>,
}

export const states = [
  { name: "People on the team", props: members },
  { name: "Invoices, with a foot row", props: invoices },
  { name: "Loading", props: { ...members, rows: [], loading: true, hold: 3 } },
  { name: "No rows", props: { ...members, rows: [], empty: <p className="text-muted-foreground">Nobody has been invited yet.</p> } },
] as unknown as { name: string; props: Record<string, unknown> }[]
