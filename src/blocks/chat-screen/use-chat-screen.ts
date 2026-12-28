import { useEffect, useRef, useState } from "react"
import type { PromptFile } from "@/components/prompt-input/prompt-input"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { useWords } from "@/lib/words"
import { en } from "./text"
import type { ChatScreenProps, Done, Thread, ThreadPrompt } from "./thread"

type Held = PromptFile & { file: File }

export function useChatScreen(props: ChatScreenProps) {
  const { threads, openId, onOpenChange, text = en } = props
  const toast = useToast()
  const words = useWords()
  // A new chat has its id from the start, so sending the first message does not rebuild the page.
  const [blank, setBlank] = useState(() => crypto.randomUUID() as string)
  const [files, setFiles] = useState<Record<string, Held[]>>({})
  const [sending, setSending] = useState<Record<string, "busy" | "failed" | undefined>>({})
  // While sending, keep the old id so it cannot be sent twice.
  if (openId === null && !sending[blank] && threads.some((t) => t.id === blank)) setBlank(crypto.randomUUID())
  const [renaming, setRenaming] = useState<Thread | null>(null)
  const last = useRef<Record<string, ThreadPrompt>>({})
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
    setSending((all) => ({ ...all, [to]: "busy" }))
    try {
      await props.onSend(to, prompt)
      setSending((all) => ({ ...all, [to]: undefined }))
      setFiles((all) => ({ ...all, [to]: [] }))
      // If they have moved to another chat, do not pull them back.
      if (where.current === from) onOpenChange(to)
      return true
    } catch {
      setSending((all) => ({ ...all, [to]: "failed" }))
      return false
    }
  }
  return {
    ...props, text, blank, files, sending, renaming, setRenaming,
    create: () => onOpenChange(null),
    open: (next: string) => onOpenChange(next),
    send: (to: string, prompt: Omit<ThreadPrompt, "uploads">) => post(to, { ...prompt, uploads: (files[to] ?? []).map((f) => f.file) }),
    again: (to: string) => (sending[to] === "failed" ? void post(to, last.current[to]) : props.onAnswerAgain(to)),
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
