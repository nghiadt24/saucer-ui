import type { ReactNode } from "react"
import type { MenuAction } from "@/components/action-menu/action-menu"
import type { ChatMessage, ChatProps, ChatResult } from "@/components/chat/chat"
import type { PromptFile } from "@/components/prompt-input/prompt-input"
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
  /** The start of the last answer, to recognise an old chat. Markdown is fine, the marks are taken out. */
  snippet?: string
  /** The most recent thing made, shown small on the sheet. */
  cover?: ReactNode
}

export type ThreadPrompt = { text: string; files: PromptFile[]; modelId?: string; uploads: File[] }

/** The screen only shows `threads` and calls these functions. If a function returns a Promise the screen waits, and on failure reports it and keeps the typed text. */
export type ChatScreenProps = {
  brand: { name: string; mark: ReactNode }
  /** Leave it out when people do not sign in. */
  account?: { name: string; src?: string; actions: MenuAction[] }
  /** Newest first. */
  threads: Thread[]
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** The open chat, `null` is the home page. The app holds it, so it can be opened from a link. */
  openId: string | null
  onOpenChange: (id: string | null) => void
  /** Fetches `messages` for a chat that has none. Leave it out when `threads` always carry them. */
  onLoad?: (id: string) => void
  /**
   * Resolve once the model has taken the question, not when the answer is complete. Before that, add the question to `threads` and set `running`.
   * Then stream by updating the last message, and clear `running` at the end.
   * A new chat has an `id` that is not in `threads` yet: create it with this exact `id`.
   * Reject if the question was not taken, and add nothing. The typed text stays in the box.
   */
  onSend: (id: string, prompt: ThreadPrompt) => Done
  /** Also runs while `onSend` is still waiting. Abort the request and let `onSend` reject: the text goes back into the box with no error. */
  onStop: (id: string) => void
  /** Answers the last question again. If it rejects, the screen says so. Put the old answer back first. */
  onAnswerAgain: (id: string) => Done
  onRate?: (id: string, message: string, rating: "good" | "bad") => void
  onRename: (id: string, title: string) => Done
  onRemove: (id: string) => Done
  onDownload?: (result: ChatResult) => void
  welcome: ChatProps["welcome"]
  prompt?: Pick<NonNullable<ChatProps["prompt"]>, "models" | "modelId" | "onModelChange" | "quotaLeft" | "placeholder" | "errorMessage"> & {
    /** `false` for a model that only reads text. The attach button goes away, and so do paste and drop. */
    attach?: boolean
  }
  banner?: ReactNode
  /** Out of questions: locks the composer, `banner` says why. */
  locked?: boolean
  /** Only the words you want to change. */
  text?: Partial<ChatScreenText>
}
