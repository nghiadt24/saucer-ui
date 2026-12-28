import { History, SquarePen } from "lucide-react"
import { Chat } from "@/components/chat/chat"
import { base, talk, useDemo } from "@/components/chat/chat.states"
import { Sidebar } from "@/components/sidebar/sidebar"

export const title = "Chat in an app"
export const options = [{ key: "full", name: "Has messages" }, { key: "empty", name: "First visit" }]
const nothing = () => {}

/** Chat in a real app, next to Sidebar, across the full width. */
export default function Screen({ option }: { option: string }) {
  const demo = useDemo(option === "full" ? talk : [])
  return (
    <Sidebar
      brand={{ name: "Assistant", mark: <SquarePen /> }}
      account={{ name: "Ava Thompson", note: "Team plan", actions: [] }}
      primary={{ name: "New chat", icon: <SquarePen />, onSelect: nothing }}
      groups={[{ id: "h", name: "Recent", icon: <History />, items: ["Year-end meeting", "A name for the coffee shop by the lake", "Fix the spreadsheet"].map((name, i) => ({ id: `${i}`, name })) }]}
      current="0"
      className="h-[calc(100dvh-4rem)]"
    >
      <Chat {...base} {...demo} className="h-full" />
    </Sidebar>
  )
}
