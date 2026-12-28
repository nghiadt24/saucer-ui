"use client"

import { Settings, Sparkle } from "lucide-react"
import { useState } from "react"
import { Toaster } from "@/components/toast/toast"
import { ChatScreen } from "./chat-screen"
import { demoChats } from "./demo-chats"
import { useDemoChats } from "./use-demo-chats"

const models = [{ id: "quick", name: "Quick", hint: "Short answers" }, { id: "deep", name: "Deep", hint: "Takes its time" }]

/** The page works right away with sample data. To connect real data, replace `useDemoChats`. `h-dvh` is the whole window: under your own header use `min-h-0 flex-1` in a column that has a height. */
export function ChatPage() {
  return <Toaster><Demo /></Toaster>
}

function Demo() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [model, setModel] = useState("quick")
  const { threads, on } = useDemoChats(demoChats, openId)
  return (
    <div className="h-dvh">
      <ChatScreen
        {...on} threads={threads} openId={openId} onOpenChange={setOpenId}
        brand={{ name: "Assistant", mark: <Sparkle /> }}
        account={{ name: "Ava Thompson", actions: [{ id: "settings", name: "Settings", icon: <Settings />, onSelect: () => {} }] }}
        welcome={{ title: "What are we making today?", ideas: ["Write a meeting invite", "Plan next week's posts"] }}
        prompt={{ models, modelId: model, onModelChange: setModel, placeholder: "Ask or hand over a task" }}
      />
    </div>
  )
}
