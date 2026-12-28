import { useEffect, useRef, useState } from "react"
import type { ChatMessage, ChatResult } from "@/components/chat/chat"
import type { ChatScreenProps, Thread } from "./thread"

export type DemoAnswer = { steps?: string[]; text: string; result?: ChatResult }
export type DemoChats = {
  threads: Thread[]
  /** The content of each chat, only fetched when the chat is opened. */
  messages: Record<string, ChatMessage[]>
  answer: (ask: string, resultId: string) => DemoAnswer
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** Keeps chats in memory and fakes the answers so the screen works right away. Replace each function with your API call. `trip` is one round trip to the server. */
export function useDemoChats(content: DemoChats, openId: string | null, start = content.threads, trip: (job: string) => Promise<unknown> = () => wait(350)) {
  const [threads, setThreads] = useState(start)
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({})
  const now = useRef(openId)
  const halted = useRef(new Set<string>())
  const count = useRef(0)
  useEffect(() => { now.current = openId }, [openId])
  // Opening a chat marks it read.
  const [seen, setSeen] = useState<string | null>(null)
  if (openId !== seen) {
    setSeen(openId)
    if (openId) setThreads((all) => all.map((t) => (t.id === openId && t.unread ? { ...t, unread: false } : t)))
  }
  useEffect(() => () => Object.values(timers.current).forEach(clearInterval), [])
  const change = (id: string, next: (t: Thread) => Partial<Thread>) => setThreads((all) => all.map((t) => (t.id === id ? { ...t, ...next(t) } : t)))
  const reply = (id: string, ask: string) => {
    const key = `r-${++count.current}`
    const { steps = [], text, result } = content.answer(ask, `result-${count.current}`)
    let tick = 0
    const patch = (next: Partial<ChatMessage>) => change(id, (t) => ({ messages: t.messages?.map((m) => (m.id === key ? { ...m, ...next } : m)) }))
    change(id, () => ({ running: true }))
    timers.current[id] = setInterval(() => {
      tick++
      if (tick === 8) change(id, (t) => ({ messages: [...(t.messages ?? []), { id: key, from: "ai", text: "" }] }))
      if (tick < 9) return
      const step = Math.floor((tick - 9) / 20)
      if (step < steps.length) return patch({ steps: steps.map((name, i) => ({ name, done: i < step })) })
      const shown = (tick - 9 - steps.length * 20) * 5
      patch({ steps: steps.map((name) => ({ name, done: true })), text: text.slice(0, Math.max(1, shown)) })
      if (shown < text.length) return
      clearInterval(timers.current[id])
      patch({ result })
      change(id, () => ({ running: false, unread: now.current !== id, snippet: text, ...(result && { cover: result.content }) }))
    }, 40)
  }
  const on: Pick<ChatScreenProps, "onLoad" | "onSend" | "onStop" | "onAnswerAgain" | "onRename" | "onRemove"> = {
    onLoad: async (id) => {
      change(id, () => ({ failed: false }))
      try { await trip(`load-${id}`) } catch { return change(id, () => ({ failed: true })) }
      change(id, (t) => ({ messages: t.messages ?? content.messages[id] ?? [{ id: "ask", from: "user", text: t.title }, { id: "answer", from: "ai", text: t.snippet ?? "" }] }))
    },
    onSend: async (id, { text, files }) => {
      halted.current.delete(id)
      await trip("send")
      if (halted.current.has(id)) throw new Error("stopped")
      const ask: ChatMessage = { id: `q-${++count.current}`, from: "user", text, files }
      setThreads((all) => {
        const old = all.find((t) => t.id === id)
        return [old ? { ...old, messages: [...(old.messages ?? []), ask] } : { id, title: text.length > 48 ? `${text.slice(0, 46)}…` : text, messages: [ask] }, ...all.filter((t) => t.id !== id)]
      })
      reply(id, text)
    },
    onStop: (id) => { halted.current.add(id); clearInterval(timers.current[id]); change(id, (t) => ({ running: false, messages: t.messages?.map((m, i, all) => (i === all.length - 1 && m.from === "ai" ? { ...m, ended: "stopped" } : m)) })) },
    onAnswerAgain: (id) => {
      const messages = threads.find((t) => t.id === id)?.messages ?? []
      const at = messages.findLastIndex((m) => m.from === "user")
      change(id, () => ({ messages: messages.slice(0, at + 1) }))
      reply(id, messages[at]?.text ?? "")
    },
    onRename: async (id, title) => { await trip("rename"); change(id, () => ({ title })) },
    onRemove: async (id) => { await trip("remove"); clearInterval(timers.current[id]); setThreads((all) => all.filter((t) => t.id !== id)) },
  }
  return { threads, setThreads, on }
}
