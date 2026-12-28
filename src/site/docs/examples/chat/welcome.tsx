import { useState } from "react"
import { Chat, type ChatMessage } from "@/components/chat/chat"

export default function Example() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  return (
    <div className="h-120 w-full">
      <Chat
        messages={messages}
        onSend={({ text }) => setMessages((now) => [
          ...now,
          { id: crypto.randomUUID(), from: "user", text },
          { id: crypto.randomUUID(), from: "ai", text: "Good place to start. Who is it for?" },
        ])}
        welcome={{ title: "What are we writing today?", ideas: ["A meeting invite", "Next week's posts"] }}
      />
    </div>
  )
}
