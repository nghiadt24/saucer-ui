import { FolderOpen, House, LogOut, Search, Settings, Sun } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { SettingsScreen } from "@/blocks/settings-screen/settings-screen"
import { demoMembers, makeBilling, useDemoSettings } from "@/blocks/settings-screen/use-demo-settings"
import { Sidebar } from "@/components/sidebar/sidebar"
import { Toaster } from "@/components/toast/toast"

export const title = "Settings screen"
/** Each option is a situation the screen opens in. Look only: someone who may not change anything, on a flat price with a discount. Offline: every action fails the first time and works on retry. */
export const options = [{ key: "full", name: "Team plan" }, { key: "late", name: "Payment failed" }, { key: "free", name: "Free plan, full" }, { key: "look", name: "Look only" }, { key: "loading", name: "Loading" }, { key: "offline", name: "Offline" }]
const nothing = () => {}

export default function Screen({ option }: { option: string }) {
  return <Toaster>{option === "look" ? <Look /> : <App option={option} />}</Toaster>
}

function begin(option: string) {
  const billing = makeBilling()
  if (option === "free") return { members: demoMembers.slice(0, 3), billing: { ...billing, planId: "free", card: undefined, invoices: [], usage: [{ id: "storage", name: "Storage", used: 1.2, limit: 5, unit: "GB" }, { id: "credits", name: "AI credits", used: 40, limit: 200 }] } }
  if (option === "late") return { members: demoMembers, billing: { ...billing, invoices: billing.invoices.map((x, i) => (i ? x : { ...x, state: "failed" as const })) } }
  return { members: demoMembers, billing }
}

function Look() {
  const [billing] = useState(makeBilling)
  return (
    <div data-state="Settings screen" className="h-[calc(100dvh-4rem)]">
      <SettingsScreen
        workspace="Northlight" profile={demoMembers[2]} members={demoMembers} onProfile={nothing}
        plans={[{ id: "team", name: "Team", price: { month: 99.5 }, flat: true, note: "Everyone included" }]}
        billing={{ ...billing, usage: [], extras: [{ id: "early", name: "Early customer discount", amount: -19.5 }] }}
      />
    </div>
  )
}

function App({ option }: { option: string }) {
  const [start] = useState(() => begin(option))
  const demo = useDemoSettings(start)
  const [status, setStatus] = useState<"ready" | "loading" | "failed">(option === "loading" ? "loading" : option === "offline" ? "failed" : "ready")
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => setStatus("ready"), option === "loading" ? 3000 : 1000)
    return () => clearTimeout(timer)
  }, [status, option])
  const tried = useRef(new Set<string>())
  const shaky = <X extends unknown[]>(id: string, job: (...args: X) => unknown) => async (...args: X) => {
    if (option === "offline" && !tried.current.has(id)) {
      await new Promise((done) => setTimeout(done, 400))
      tried.current.add(id)
      throw new Error("offline")
    }
    await job(...args)
  }
  return (
    <div data-state="Settings screen">
      <Sidebar
        brand={{ name: demo.workspace, mark: <Sun /> }}
        account={{ name: demo.profile.name, note: "Owner", actions: [{ id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing }] }}
        primary={{ name: "Find a project", icon: <Search />, onSelect: nothing }}
        groups={[{ id: "work", name: "Work", icon: <House />, items: [{ id: "home", name: "Home", icon: <House /> }, { id: "projects", name: "Projects", icon: <FolderOpen />, count: 14 }, { id: "settings", name: "Settings", icon: <Settings /> }] }]}
        current="settings" onNavigate={nothing} className="h-[calc(100dvh-4rem)]"
      >
        <SettingsScreen
          {...demo} status={status} onRetry={() => setStatus("loading")}
          onProfile={shaky("profile", demo.onProfile)} onInvite={shaky("invite", demo.onInvite)} onRole={shaky("role", demo.onRole)} onRemove={shaky("remove", demo.onRemove)}
          onNotice={shaky("notice", demo.onNotice)} onPlan={shaky("plan", demo.onPlan)} onCancel={shaky("cancel", demo.onCancel)} onResume={shaky("resume", demo.onResume)}
          onPay={shaky("pay", demo.onPay)} onCard={shaky("card", demo.onCard)} onDownload={shaky("download", demo.onDownload)} onDelete={shaky("delete", demo.onDelete)}
        />
      </Sidebar>
    </div>
  )
}
