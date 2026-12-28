import { Badge } from "@/components/badge/badge"
import { Table, type TableColumn } from "@/components/table/table"

type Invoice = { id: string; month: string; paid: boolean; total: string }

const rows: Invoice[] = [
  { id: "1", month: "December", paid: false, total: "$49" },
  { id: "2", month: "November", paid: true, total: "$49" },
  { id: "3", month: "October", paid: true, total: "$1,240" },
]
const columns: TableColumn<Invoice>[] = [
  { id: "month", name: "Month", cell: (r) => <span className="font-medium">{r.month}</span> },
  { id: "state", name: "Status", width: 7, cell: (r) => <Badge tone={r.paid ? "success" : "danger"}>{r.paid ? "Paid" : "Late"}</Badge> },
  { id: "total", name: "Total", width: 5.5, end: true, cell: (r) => r.total },
]

export default function Example() {
  return <div className="w-full max-w-lg"><Table label="Invoices" columns={columns} rows={rows} /></div>
}
