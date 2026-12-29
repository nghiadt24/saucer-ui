import { Bot, ChartNoAxesColumn, KeyRound, LogOut, Plus, Settings, Store, Users } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { Block } from "@/blocks/dashboard-screen/dashboard"
import { DashboardScreen, type DashboardScreenProps } from "@/blocks/dashboard-screen/dashboard-screen"
import { vi as viText } from "@/blocks/dashboard-screen/text"
import { useDemoDashboard } from "@/blocks/dashboard-screen/use-demo-dashboard"
import { Sidebar } from "@/components/sidebar/sidebar"
import { vi, WordsProvider } from "@/lib/words"

export const title = "Dashboard screen"
/** Each option is a situation the screen opens in. Some blocks fail: retrying works, the list only the second time. Only three numbers: no period, nothing to compare with, in Vietnamese. */
export const options = [{ key: "ai", name: "AI app" }, { key: "saas", name: "SaaS" }, { key: "new", name: "New account" }, { key: "loading", name: "Loading" }, { key: "some", name: "Some blocks fail" }, { key: "down", name: "Everything fails" }, { key: "lean", name: "Only three numbers" }]
const nothing = () => {}

export default function Screen({ option }: { option: string }) {
  return option === "lean" ? <Lean /> : <App option={option} />
}

function Lean() {
  return (
    <WordsProvider words={vi}>
      <div data-state="Dashboard screen" className="h-[calc(100dvh-4rem)]">
        <DashboardScreen
          text={viText} labels={["T2", "T3", "T4", "T5", "T6"]}
          metrics={[{ id: "orders", name: "Đơn hàng", values: [12, 18, null, 21, 26] }, { id: "sold", name: "Doanh thu", values: [1200000, 2400000, null, 3100000, 3900000], format: { style: "currency", currency: "VND" } }, { id: "back", name: "Đơn trả lại", values: [0, 0, 0, 0, 0] }]}
          top={{ title: "Bán chạy", columns: ["Món", "Đã bán"], rows: [{ id: "a", name: "Cốc men lam, loại lớn có nắp và đĩa lót bằng gỗ sồi", value: 31, href: "#dashboard-screen/lean/light" }, { id: "b", name: "Bình hoa", value: 12 }] }}
        />
      </div>
    </WordsProvider>
  )
}

function App({ option }: { option: string }) {
  const saas = option === "saas"
  const demo = useDemoDashboard(saas ? "saas" : "ai")
  const [failed, setFailed] = useState<Block[]>(option === "some" ? ["trend", "top"] : option === "down" ? ["metrics", "trend", "split", "top"] : [])
  const [waiting, setWaiting] = useState(option === "loading")
  useEffect(() => { if (waiting) { const timer = setTimeout(() => setWaiting(false), 3000); return () => clearTimeout(timer) } }, [waiting])
  const tried = useRef(false)
  const props: DashboardScreenProps = {
    ...demo, failed,
    onRetry: async (block) => {
      await new Promise((done) => setTimeout(done, 500))
      if (option === "some" && block === "top" && !tried.current) { tried.current = true; throw new Error("offline") }
      setFailed((all) => all.filter((b) => b !== block))
    },
    ...(waiting && { metrics: demo.metrics?.map(({ id, name }) => ({ id, name })), trend: { title: "Runs by kind" }, split: { title: "Cost by model" }, top: demo.top && { ...demo.top, rows: undefined } }),
    ...(option === "new" && { empty: { title: "No runs yet", note: "Create a key and send your first run. The numbers show up here a minute later.", icon: <KeyRound />, actions: [{ id: "key", name: "Create a key", icon: <Plus />, onSelect: nothing }] } }),
  }
  return (
    <div data-state="Dashboard screen">
      <Sidebar
        brand={saas ? { name: "Cloud Shop", mark: <Store /> } : { name: "Northlight AI", mark: <Bot /> }}
        account={{ name: "Ava Thompson", note: "Owner", actions: [{ id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing }] }}
        groups={[{ id: "work", name: "Work", icon: <ChartNoAxesColumn />, items: [{ id: "overview", name: "Overview", icon: <ChartNoAxesColumn /> }, { id: "people", name: saas ? "Customers" : "People", icon: <Users /> }] }, { id: "set", name: "Settings", icon: <Settings />, items: [{ id: "keys", name: "Keys", icon: <KeyRound /> }] }]}
        current="overview" onNavigate={nothing} className="h-[calc(100dvh-4rem)]"
      ><DashboardScreen {...props} /></Sidebar>
    </div>
  )
}
