import { Sparkle } from "lucide-react"
import { useState } from "react"
import { ChatScreen } from "@/blocks/chat-screen/chat-screen"
import { useDemoChats } from "@/blocks/chat-screen/use-demo-chats"
import { Toaster } from "@/components/toast/toast"
import { demo } from "./chat-demo"
import { DemoBar } from "./demo-bar"

const models = [{ id: "quick", name: "Quick", hint: "Questions and wording fixes" }, { id: "deep", name: "Deep thinking", hint: "Long, many-step analysis" }]

export const ChatDemo = () => <><DemoBar current="/chat" /><Toaster><App /></Toaster></>

function App() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [model, setModel] = useState("quick")
  const { threads, on } = useDemoChats(demo, openId)
  return (
    <main className="h-[calc(100dvh-4rem)]">
      <ChatScreen
        {...on} threads={threads} openId={openId} onOpenChange={setOpenId}
        brand={{ name: "Assistant", mark: <Sparkle /> }} account={{ name: "Ava Thompson", note: "Team plan", actions: [] }}
        welcome={{ title: "What are we doing today?", ideas: ["Write a year-end meeting email", "Pick four photos for the shop page", "Schedule next week's posts"] }}
        prompt={{ models, modelId: model, onModelChange: setModel, placeholder: "Ask or hand over a task", quotaLeft: 0.7 }}
      />
    </main>
  )
}
