import { ChartNoAxesColumn, CreditCard, FileText, Inbox, Search, Settings, Store, Users } from "lucide-react"
import { useState, useSyncExternalStore } from "react"
import { CustomersScreen } from "@/blocks/customers-screen/customers-screen"
import { useDemoCustomers } from "@/blocks/customers-screen/use-demo-customers"
import { CommandMenu } from "@/components/command-menu/command-menu"
import { Sidebar } from "@/components/sidebar/sidebar"
import { Toaster } from "@/components/toast/toast"
import { DemoBar } from "./demo-bar"

const never = () => () => {}
const places = [{ id: "inbox", name: "Inbox", icon: <Inbox />, count: 12 }, { id: "customers", name: "Customers", icon: <Users /> }, { id: "invoices", name: "Invoices", icon: <FileText /> }, { id: "reports", name: "Reports", icon: <ChartNoAxesColumn /> }]

/** The block brings only the customers. The sidebar and the command menu around it show how it sits in an app. */
export const CustomersDemo = () => <><DemoBar current="/customers" /><noscript><p className="px-4 py-2 text-center text-sm">The sample customers need JavaScript to show up.</p></noscript><Toaster><App /></Toaster></>

function App() {
  const { setCustomers: _, ...demo } = useDemoCustomers()
  // The sample dates count back from today, so rows from build time would not match. Show the loading rows until the browser takes over.
  const live = useSyncExternalStore(never, () => true, () => false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [finding, setFinding] = useState(false)
  return (
    <>
      <Sidebar
        brand={{ name: "Cloud Shop", mark: <Store /> }} account={{ name: "Ava Thompson", note: "Shop owner", actions: [] }}
        primary={{ name: "Find customer", icon: <Search />, onSelect: () => setFinding(true) }}
        groups={[{ id: "work", name: "Work", icon: <Inbox />, items: places }, { id: "settings", name: "Settings", icon: <Settings />, items: [{ id: "billing", name: "Plan and billing", icon: <CreditCard /> }, { id: "team", name: "People", icon: <Users /> }] }]}
        current="customers" onNavigate={() => setOpenId(null)} className="h-[calc(100dvh-4rem)]"
      >
        <CustomersScreen {...demo} customers={live ? demo.customers : []} status={live ? "ready" : "loading"} openId={openId} onOpenChange={setOpenId} />
      </Sidebar>
      <CommandMenu label="Find customer" open={finding} onOpenChange={setFinding} groups={[{ id: "people", name: "Customers", items: demo.customers.map((c) => ({ id: c.id, name: c.name, note: c.email, keywords: c.email, onSelect: () => setOpenId(c.id) })) }]} />
    </>
  )
}
