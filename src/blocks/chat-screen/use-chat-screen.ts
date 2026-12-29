import { useEffect, useRef, useState } from "react"
import type { PromptFile } from "@/components/prompt-input/prompt-input"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { useInBrowser } from "@/lib/use-in-browser"
import { useWords } from "@/lib/words"
import { en } from "./text"
import type { ChatScreenProps, Done, Thread, ThreadPrompt } from "./thread"

type Held = PromptFile & { file: File }

export function useChatScreen(props: ChatScreenProps) {
  const { threads, openId, onOpenChange } = props
  const text = { ...en, ...props.text }
  const toast = useToast()
  const words = useWords()
  const live = useInBrowser()
  // A new chat has its id before anything is typed, so sending the first message does not rebuild the page.
  const [blank, setBlank] = useState("")
  const [files, setFiles] = useState<Record<string, Held[]>>({})
  const [sending, setSending] = useState<Record<string, "busy" | "failed" | undefined>>({})
  // While sending, keep the old id so it cannot be sent twice.
  if (live && (!blank || (openId === null && !sending[blank] && threads.some((t) => t.id === blank)))) setBlank(crypto.randomUUID())
  const [renaming, setRenaming] = useState<Thread | null>(null)
  const last = useRef<Record<string, ThreadPrompt>>({})
  const halted = useRef(new Set<string>())
  /** The chat just started from the home page. */
  const asked = useRef<string>(undefined)
  const where = useRef(openId)
  useEffect(() => { where.current = openId })

  const attempt = async (job: () => Done, done: ToastMessage, missed: string): Promise<ToastMessage> => {
    try {
      await job()
      return done
    } catch {
      return { tone: "error", title: missed, detail: text.checkConnection, action: { label: words.retry, onClick: () => attempt(job, done, missed) } }
    }
  }
  const post = async (to: string, prompt: ThreadPrompt) => {
    if (sending[to] === "busy") return false
    const from = where.current
    last.current[to] = prompt
    halted.current.delete(to)
    setSending((all) => ({ ...all, [to]: "busy" }))
    try {
      await props.onSend(to, prompt)
      setSending((all) => ({ ...all, [to]: undefined }))
      setFiles((all) => ({ ...all, [to]: [] }))
      // If they have moved to another chat, do not pull them back.
      if (where.current === from && from !== to) {
        asked.current = to
        onOpenChange(to)
      }
      return true
    } catch {
      setSending((all) => ({ ...all, [to]: halted.current.has(to) ? undefined : "failed" }))
      return false
    }
  }
  return {
    ...props, text, blank, files, sending, renaming, setRenaming,
    takeAsked: () => {
      const id = asked.current
      asked.current = undefined
      return id
    },
    create: () => onOpenChange(null),
    open: (next: string) => onOpenChange(next),
    send: (to: string, prompt: Omit<ThreadPrompt, "uploads">) => post(to, { ...prompt, uploads: (files[to] ?? []).map((f) => f.file) }),
    stop: (to: string) => {
      halted.current.add(to)
      props.onStop(to)
    },
    again: async (to: string) => {
      if (sending[to] === "failed") return void post(to, last.current[to])
      const missed = await attempt(() => props.onAnswerAgain(to), { title: "" }, text.againFailed)
      if (missed.tone === "error") toast(missed)
    },
    addFiles: (to: string, list: File[]) => setFiles((all) => ({ ...all, [to]: [...(all[to] ?? []), ...list.map((file) => ({ id: crypto.randomUUID(), name: file.name, file }))] })),
    dropFile: (to: string, file: string) => setFiles((all) => ({ ...all, [to]: (all[to] ?? []).filter((f) => f.id !== file) })),
    remove: async (gone: Thread) => {
      toast(await attempt(async () => {
        await props.onRemove(gone.id)
        if (where.current === gone.id) onOpenChange(null)
      }, { title: text.removed }, text.removeFailed))
    },
  }
}
export type ChatState = ReturnType<typeof useChatScreen>
