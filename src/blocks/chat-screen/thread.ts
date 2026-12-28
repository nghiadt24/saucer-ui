import type { ReactNode } from "react"
import type { ChatMessage, ChatProps, ChatResult } from "@/components/chat/chat"
import type { PromptFile } from "@/components/prompt-input/prompt-input"
import type { SidebarProps } from "@/components/sidebar/sidebar"
import type { ChatScreenText } from "./text"

export type Done = void | Promise<unknown>

export type Thread = {
  id: string
  title: string
  /** Left out means not loaded. The screen calls `onLoad` when the chat is opened. */
  messages?: ChatMessage[]
  /** The content could not be loaded. */
  failed?: boolean
  running?: boolean
  /** There is a new answer not yet seen. */
  unread?: boolean
  /** A few words of the last answer, to recognise an old chat. */
  snippet?: string
  /** The most recent thing made, shown small on the sheet. */
  cover?: ReactNode
}

export type ThreadPrompt = { text: string; files: PromptFile[]; modelId?: string; uploads: File[] }

/** The screen only shows `threads` and calls these functions. If a function returns a Promise the screen waits, and on failure reports it and keeps the typed text. */
export type ChatScreenProps = Pick<SidebarProps, "brand" | "account"> & {
  /** Newest first. */
  threads: Thread[]
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** The open chat, `null` is the home page. The app holds it, so it can be opened from a link. */
  openId: string | null
  onOpenChange: (id: string | null) => void
  onLoad: (id: string) => void
  /** For a new chat the `id` is not yet in `threads`: create the chat with this exact `id` before the Promise resolves. If it fails, do not create it. */
  onSend: (id: string, prompt: ThreadPrompt) => Done
  onStop: (id: string) => void
  /** Answers the last question again. */
  onAnswerAgain: (id: string) => void
  onRate?: (id: string, message: string, rating: "good" | "bad") => void
  onRename: (id: string, title: string) => Done
  onRemove: (id: string) => Done
  onDownload?: (result: ChatResult) => void
  welcome: ChatProps["welcome"]
  prompt?: Pick<NonNullable<ChatProps["prompt"]>, "models" | "modelId" | "onModelChange" | "quotaLeft" | "placeholder">
  banner?: ReactNode
  /** Out of questions: locks the composer, `banner` says why. */
  locked?: boolean
  text?: ChatScreenText
}
