import { Bell, ChartNoAxesColumn, CreditCard, FileText, Inbox, LogOut, Settings, Sparkle, SquarePen, Users } from "lucide-react"
import { useState } from "react"
import { Sidebar, type NavGroup } from "@/components/sidebar/sidebar"

const groups: NavGroup[] = [
  { id: "work", name: "Work", icon: <Inbox />, items: [
    { id: "inbox", name: "Inbox", icon: <Inbox />, count: 12 },
    { id: "customers", name: "Customers", icon: <Users /> },
    { id: "invoices", name: "Invoices", icon: <FileText />, count: 3 },
    { id: "reports", name: "Reports", icon: <ChartNoAxesColumn /> },
  ] },
  { id: "setup", name: "Settings", icon: <Settings />, items: [
    { id: "alerts", name: "Notifications", icon: <Bell /> },
    { id: "billing", name: "Plan and billing", icon: <CreditCard /> },
  ] },
]
const names = Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.id, i.name])))

export default function Example() {
  const [page, setPage] = useState("customers")
  return (
    <div className="w-full overflow-clip rounded-field border">
      <Sidebar
        className="h-120"
        brand={{ name: "Cloud Store", mark: <Sparkle /> }}
        primary={{ name: "New invoice", icon: <SquarePen />, onSelect: () => setPage("invoices") }}
        groups={groups}
        account={{ name: "Ava Thompson", note: "Team plan", actions: [{ id: "out", name: "Sign out", icon: <LogOut />, onSelect: () => {} }] }}
        current={page}
        onNavigate={setPage}
      >
        <div className="p-6 text-xl font-semibold tracking-tight">{names[page]}</div>
      </Sidebar>
    </div>
  )
}
