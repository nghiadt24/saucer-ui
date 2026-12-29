import { FolderOpen, House, Settings, Sun, Users } from "lucide-react"
import { SettingsScreen } from "@/blocks/settings-screen/settings-screen"
import { useDemoSettings } from "@/blocks/settings-screen/use-demo-settings"
import { Sidebar } from "@/components/sidebar/sidebar"
import { Toaster } from "@/components/toast/toast"
import { DemoBar } from "./demo-bar"

const places = [{ id: "home", name: "Home", icon: <House /> }, { id: "projects", name: "Projects", icon: <FolderOpen />, count: 14 }, { id: "clients", name: "Clients", icon: <Users /> }, { id: "settings", name: "Settings", icon: <Settings /> }]

/** The block brings only the settings. The sidebar around it shows how it sits in an app. */
export const SettingsDemo = () => <><DemoBar current="/settings" /><noscript><p className="px-4 py-2 text-center text-sm">The sample settings need JavaScript to show up: a plan, the people on it, a profile, email choices and invoices, with the next bill beside them.</p></noscript><Toaster><App /></Toaster></>

function App() {
  const demo = useDemoSettings()
  return (
    <Sidebar
      brand={{ name: demo.workspace, mark: <Sun /> }} account={{ name: demo.profile.name, note: "Owner", actions: [] }}
      groups={[{ id: "work", name: "Work", icon: <House />, items: places }]} current="settings" onNavigate={() => {}} className="h-[calc(100dvh-4rem)]"
    >
      <SettingsScreen {...demo} />
    </Sidebar>
  )
}
