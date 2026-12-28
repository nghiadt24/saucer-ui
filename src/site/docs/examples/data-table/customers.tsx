import { Archive, Download, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { Badge } from "@/components/badge/badge"
import { DataTable, type DataColumn } from "@/components/data-table/data-table"

type Customer = { id: string; name: string; plan: "Free" | "Team"; late: boolean; paid: number }

const start: Customer[] = [
  { id: "1", name: "Ava Thompson", plan: "Team", late: false, paid: 1290 },
  { id: "2", name: "Ben Carter", plan: "Free", late: false, paid: 0 },
  { id: "3", name: "Chloe Martin", plan: "Team", late: true, paid: 240 },
  { id: "4", name: "Daniel Kim", plan: "Team", late: false, paid: 8600 },
  { id: "5", name: "Elena Rossi", plan: "Free", late: false, paid: 0 },
  { id: "6", name: "Felix Wagner", plan: "Team", late: true, paid: 415 },
]
const columns: DataColumn<Customer>[] = [
  { id: "name", name: "Customer", sort: (r) => r.name, cell: (r) => <span className="truncate font-medium">{r.name}</span> },
  { id: "state", name: "Status", width: 6.5, cell: (r) => <Badge tone={r.late ? "danger" : "success"}>{r.late ? "Late" : "Active"}</Badge> },
  { id: "plan", name: "Plan", width: 5.5, roomy: true, sort: (r) => r.plan, cell: (r) => r.plan },
  { id: "paid", name: "Paid", width: 6, end: true, roomy: true, sort: (r) => r.paid, cell: (r) => `$${r.paid.toLocaleString("en-US")}` },
]
const plans = ["Free", "Team"].map((name) => ({ id: name, name }))

export default function Example() {
  const [rows, setRows] = useState(start)
  const remove = (gone: Customer[]) => setRows((now) => now.filter((r) => !gone.includes(r)))
  return (
    <div className="w-full">
      <DataTable
        label="Customers"
        searchLabel="Search customers"
        rows={rows}
        columns={columns}
        nameOf={(r) => r.name}
        pageSize={4}
        filters={[{ id: "plan", name: "Plan", column: "plan", of: (r) => r.plan, options: plans }]}
        bulk={[
          { id: "export", name: "Export", icon: <Download aria-hidden />, onSelect: () => {} },
          { id: "archive", name: "Archive", icon: <Archive aria-hidden />, onSelect: remove },
          { id: "delete", name: "Delete", icon: <Trash2 aria-hidden />, danger: true, warning: "Their payment history goes too.", onSelect: remove },
        ]}
        actionsOf={(r) => [
          { id: "edit", name: "Edit", icon: <Pencil />, onSelect: () => {} },
          { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Their payment history goes too.", onSelect: () => remove([r]) },
        ]}
      />
    </div>
  )
}
