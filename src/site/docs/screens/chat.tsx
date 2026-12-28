"use client"

import { Sparkle } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { ChatScreen } from "@/blocks/chat-screen/chat-screen"
import type { Thread } from "@/blocks/chat-screen/thread"
import type { ChatMessage } from "@/components/chat/chat"
import { Toaster } from "@/components/toast/toast"

const KEY = "chats"
function read(): Thread[] {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(all) ? all : []
  } catch { return [] }
}
/** Nothing runs once the page is gone, so an answer still running is saved as cut short. */
function settled(t: Thread): Thread {
  if (!t.running) return t
  const all = t.messages ?? [], last = all.at(-1)
  const cut: ChatMessage = { ...(last?.from === "ai" ? last : { id: crypto.randomUUID(), from: "ai", text: "" }), ended: "failed" }
  return { ...t, running: false, messages: [...all.filter((m) => m.id !== cut.id), cut] }
}
const inAddress = () => new URLSearchParams(location.search).get("chat")
const never = () => () => {}

export function ChatPage() {
  // The server cannot know what this browser holds, so the chats only render in the browser.
  const here = useSyncExternalStore(never, () => true, () => false)
  return <Toaster><div className="h-dvh">{here && <Chats />}</div></Toaster>
}

function Chats() {
  const [threads, setThreads] = useState(read)
  // The open chat is in the address, so reload, links and the Back button work.
  const [openId, setOpenId] = useState(inAddress)
  const requests = useRef(new Map<string, AbortController>())
  const viewing = useRef(openId)
  useEffect(() => { viewing.current = openId }, [openId])
  useEffect(() => {
    const back = () => setOpenId(inAddress())
    addEventListener("popstate", back)
    return () => removeEventListener("popstate", back)
  }, [])
  const latest = useRef(threads)
  useEffect(() => { latest.current = threads }, [threads])
  useEffect(() => {
    // Once a second and when leaving. Saving a moment after the last change would wait for the whole answer.
    let kept = latest.current
    const save = () => {
      if (kept === latest.current) return
      kept = latest.current
      try { localStorage.setItem(KEY, JSON.stringify(kept.map(settled))) } catch { /* storage is full or blocked */ }
    }
    const timer = setInterval(save, 1000)
    addEventListener("pagehide", save)
    return () => { save(); clearInterval(timer); removeEventListener("pagehide", save) }
  }, [])

  const change = (id: string, next: (t: Thread) => Partial<Thread>) => setThreads((all) => all.map((t) => (t.id === id ? { ...t, ...next(t) } : t)))
  // Whatever is on screen has been read, however it was opened.
  if (threads.some((t) => t.id === openId && t.unread)) setThreads(threads.map((t) => (t.id === openId ? { ...t, unread: false } : t)))
  const messagesOf = (id: string) => threads.find((t) => t.id === id)?.messages ?? []

  /** Rejects when the model refuses or `onStop` aborts, before a single word has arrived. */
  async function ask(id: string, messages: ChatMessage[]) {
    const stop = new AbortController()
    requests.current.set(id, stop)
    const answer = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages: messages.filter((m) => m.text).map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text })) }),
      signal: stop.signal,
    })
    if (!answer.ok || !answer.body) throw new Error(`The model answered ${answer.status}`)
    return { body: answer.body, stop }
  }
  async function stream(id: string, { body, stop }: Awaited<ReturnType<typeof ask>>) {
    const key = crypto.randomUUID()
    const show = (next: Partial<ChatMessage>) => change(id, (t) => ({ messages: t.messages?.map((m) => (m.id === key ? { ...m, ...next } : m)) }))
    let text = ""
    change(id, (t) => ({ messages: [...(t.messages ?? []), { id: key, from: "ai", text }] }))
    try {
      const reader = body.pipeThrough(new TextDecoderStream()).getReader()
      for (let part = await reader.read(); !part.done; part = await reader.read()) show({ text: (text += part.value) })
    } catch {
      show({ ended: stop.signal.aborted ? "stopped" : "failed" })
    }
    change(id, () => ({ running: false, snippet: text, unread: viewing.current !== id }))
  }

  return (
    <ChatScreen
      brand={{ name: "Assistant", mark: <Sparkle /> }}
      welcome={{ title: "What are we making today?", ideas: ["Write a meeting invite"] }}
      prompt={{ attach: false, placeholder: "Ask anything", errorMessage: "Not sent. The model didn't answer." }}
      threads={threads} openId={openId}
      onOpenChange={(id) => {
        history.pushState(null, "", id ? `?chat=${id}` : location.pathname)
        setOpenId(id)
      }}
      onSend={async (id, { text }) => {
        const messages: ChatMessage[] = [...messagesOf(id), { id: crypto.randomUUID(), from: "user", text }]
        const answer = await ask(id, messages)
        // Taken: only now does the question join the chat, which moves to the front.
        setThreads((all) => [{ id, title: text.slice(0, 60), ...all.find((t) => t.id === id), messages, running: true }, ...all.filter((t) => t.id !== id)])
        void stream(id, answer)
      }}
      onStop={(id) => requests.current.get(id)?.abort()}
      onAnswerAgain={async (id) => {
        const old = messagesOf(id)
        const messages = old.slice(0, old.findLastIndex((m) => m.from === "user") + 1)
        change(id, () => ({ messages, running: true }))
        try {
          void stream(id, await ask(id, messages))
        } catch (error) {
          change(id, () => ({ messages: old, running: false }))
          if (!requests.current.get(id)?.signal.aborted) throw error
        }
      }}
      onRename={(id, title) => change(id, () => ({ title }))}
      onRemove={(id) => { requests.current.get(id)?.abort(); setThreads((all) => all.filter((t) => t.id !== id)) }}
    />
  )
}
