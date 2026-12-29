import { ChartNoAxesColumn, CreditCard, FileText, Inbox, LogOut, Search, Settings, Store, Users } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { CommandMenu } from "@/components/command-menu/command-menu"
import { Sidebar } from "@/components/sidebar/sidebar"
import { Toaster } from "@/components/toast/toast"
import { CustomersScreen } from "@/blocks/customers-screen/customers-screen"
import type { Customer } from "@/blocks/customers-screen/customer"
import { demoWords, makeCustomers, useDemoCustomers } from "@/blocks/customers-screen/use-demo-customers"

export const title = "Customers screen"
/** Each option is a situation the screen opens in. Offline: every action fails the first time and works on retry. Invoices on demand: a backend that lists customers without invoices, archives and cannot export. */
export const options = [{ key: "full", name: "Has customers" }, { key: "empty", name: "First visit" }, { key: "loading", name: "Loading" }, { key: "offline", name: "Offline" }, { key: "lean", name: "Invoices on demand" }]
const words = { ...demoWords, pro: "Plus" }
const sample = makeCustomers(["Ava Thompson", "Chloé Martin", "Ben Carter", "Mia Alvarez", "Liam Okafor", "Zoe Lindqvist", "Ethan Park", "Isla Moreau", "Lucas Ferreira", "Nora Haddad", "Omar Rahman", "Northfield Ceramics and Interior Furnishings Company Ltd", "Theo Nakamura", "Elena Petrova", "Samir Desai", "Clara Hoffmann", "Jonah Mbeki", "Freya Olsen"], words)
const nothing = () => {}

export default function Screen({ option }: { option: string }) {
  return <Toaster>{option === "lean" ? <Lean /> : <App option={option} />}</Toaster>
}

function Lean() {
  const [customers, setCustomers] = useState<Customer[]>(() => sample.slice(0, 6).map(({ invoices: _, events: __, phone: ___, ...c }) => c))
  const [openId, setOpenId] = useState<string | null>(null)
  const loads = useRef(0)
  const change = (id: string, next: Partial<Customer>) => setCustomers((all) => all.map((c) => (c.id === id ? { ...c, ...next } : c)))
  return (
    <div data-state="Customers screen" className="h-[calc(100dvh-4rem)]">
      <CustomersScreen
        customers={customers} openId={openId} onOpenChange={setOpenId} text={{ name: "Company" }} archive
        onLoad={async (c) => {
          const time = ++loads.current
          change(c.id, { failed: false })
          await new Promise((done) => setTimeout(done, 500))
          if (time === 1) return change(c.id, { failed: true })
          change(c.id, { invoices: [{ id: "a", name: `INV-${time}`, amount: 79.5, date: "2026-12-01", state: "late" }] })
        }}
        onRemove={(gone) => setCustomers((all) => all.filter((c) => !gone.includes(c)))} onRemind={nothing}
      />
    </div>
  )
}

function App({ option }: { option: string }) {
  const { setCustomers, ...demo } = useDemoCustomers(option === "full" ? sample : [], words)
  const [status, setStatus] = useState<"ready" | "loading" | "failed">(option === "loading" ? "loading" : option === "offline" ? "failed" : "ready")
  const [openId, setOpenId] = useState<string | null>(null)
  const [finding, setFinding] = useState(false)
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => { setCustomers(sample); setStatus("ready") }, option === "loading" ? 3000 : 1200)
    return () => clearTimeout(timer)
  }, [status, option, setCustomers])
  const tried = useRef(new Set<string>())
  const shaky = <X extends unknown[]>(id: string, job: (...args: X) => unknown) => async (...args: X) => {
    if (option === "offline" && !tried.current.has(id)) { tried.current.add(id); throw new Error("offline") }
    await job(...args)
  }
  const go = [{ id: "inbox", name: "Inbox", icon: <Inbox />, count: 12 }, { id: "customers", name: "Customers", icon: <Users /> }, { id: "invoices", name: "Invoices", icon: <FileText /> }, { id: "reports", name: "Reports", icon: <ChartNoAxesColumn /> }]
  return (
    <div data-state="Customers screen">
      <Sidebar
        brand={{ name: "Cloud Shop", mark: <Store /> }}
        account={{ name: "Ava Thompson", note: "Shop owner", actions: [{ id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing }] }}
        primary={{ name: "Find customer", icon: <Search />, onSelect: () => setFinding(true) }}
        groups={[{ id: "work", name: "Work", icon: <Inbox />, items: go }, { id: "set", name: "Settings", icon: <Settings />, items: [{ id: "bill", name: "Plan and billing", icon: <CreditCard /> }] }]}
        current="customers" onNavigate={() => setOpenId(null)} className="h-[calc(100dvh-4rem)]"
      >
        <CustomersScreen
          customers={demo.customers} status={status} onRetry={() => setStatus("loading")} openId={openId} onOpenChange={setOpenId}
          onCreate={shaky("create", demo.onCreate)} onEdit={shaky("edit", demo.onEdit)} onRemove={shaky("remove", demo.onRemove)} onRemind={shaky("remind", demo.onRemind)} onExport={shaky("export", demo.onExport)}
        />
      </Sidebar>
      <CommandMenu label="Find customer" open={finding} onOpenChange={setFinding} groups={[{ id: "people", name: "Customers", items: demo.customers.map((c) => ({ id: c.id, name: c.name, note: c.email, keywords: c.email, onSelect: () => setOpenId(c.id) })) }]} />
    </div>
  )
}
