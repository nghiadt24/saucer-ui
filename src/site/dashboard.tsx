import { Bot, ChartNoAxesColumn, Store } from "lucide-react"
import { useState } from "react"
import { DashboardScreen } from "@/blocks/dashboard-screen/dashboard-screen"
import { useDemoDashboard } from "@/blocks/dashboard-screen/use-demo-dashboard"
import { Sidebar } from "@/components/sidebar/sidebar"
import { DemoBar } from "./demo-bar"

const places = [{ id: "ai", name: "AI app", icon: <Bot /> }, { id: "saas", name: "SaaS", icon: <Store /> }]

/** The block brings only the overview. The sidebar around it switches between two sets of sample numbers. */
export function DashboardDemo() {
  const [kind, setKind] = useState("ai")
  return (
    <>
      <DemoBar current="/dashboard" />
      <noscript><p className="px-4 py-2 text-center text-sm">The sample overview needs JavaScript to show its numbers: four measures, a chart by day, a cost split and a list of who spends most.</p></noscript>
      <Sidebar
        brand={{ name: "Northlight", mark: <ChartNoAxesColumn /> }} account={{ name: "Maya Lindqvist", note: "Owner", actions: [] }}
        groups={[{ id: "samples", name: "Overview", icon: <ChartNoAxesColumn />, items: places }]} current={kind} onNavigate={setKind} className="h-[calc(100dvh-4rem)]"
      >
        <Numbers key={kind} kind={kind === "saas" ? "saas" : "ai"} />
      </Sidebar>
    </>
  )
}

const Numbers = ({ kind }: { kind: "ai" | "saas" }) => <DashboardScreen {...useDemoDashboard(kind)} />
