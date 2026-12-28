import { useEffect, useState } from "react"
import { Chat, type ChatMessage } from "@/components/chat/chat"

const answer = "Here is a first draft. **Keep it to one screen**, and put the date in the first line."
const start: ChatMessage[] = [
  { id: "1", from: "user", text: "Plan a two-day summer fair for 300 people" },
  {
    id: "2", from: "ai",
    text: "Two days work well if each has one job.\n\n- **Day one** is setup and a small opening for partners\n- **Day two** is open to everyone, with music after five",
    steps: [{ name: "Read last year's plan", done: true }, { name: "Checked the weather", done: true }],
    sources: [{ title: "Outdoor event checklist", href: "https://example.com/checklist" }],
  },
]

export default function Example() {
  const [messages, setMessages] = useState(start)
  const [running, setRunning] = useState(false)

  // Stands in for your model. Append the text you receive to the last message instead.
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setMessages((now) => {
      const last = now[now.length - 1]
      return [...now.slice(0, -1), { ...last, text: answer.slice(0, last.text.length + 6) }]
    }), 60)
    const end = setTimeout(() => setRunning(false), answer.length * 12)
    return () => { clearInterval(timer); clearTimeout(end) }
  }, [running])

  const reply = (list: ChatMessage[]) => {
    setMessages([...list, { id: crypto.randomUUID(), from: "ai", text: "" }])
    setRunning(true)
  }
  return (
    <div className="h-150 w-full">
      <Chat
        messages={messages}
        status={running ? "running" : "idle"}
        onSend={({ text }) => reply([...messages, { id: crypto.randomUUID(), from: "user", text }])}
        onRetry={() => reply(messages.slice(0, -1))}
        onStop={() => {
          setRunning(false)
          setMessages((now) => now.map((m, i) => (i === now.length - 1 ? { ...m, ended: "stopped" } : m)))
        }}
        welcome={{ title: "What are we planning?" }}
        prompt={{ placeholder: "Ask for something" }}
      />
    </div>
  )
}
