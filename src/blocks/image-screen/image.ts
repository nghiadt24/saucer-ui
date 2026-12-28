import type { ReactNode } from "react"
import type { PromptFile, PromptInputProps } from "@/components/prompt-input/prompt-input"
import type { MenuAction } from "@/components/action-menu/action-menu"
import type { ImageScreenText } from "./text"

export type Done = void | Promise<unknown>
export type Ratio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9"
export type Look = {
  ratio: Ratio
  /** From 1 to 4. */
  count: number
  /** From 0 to 100. Higher follows the prompt more closely. */
  closeness: number
}

export type Picture = {
  id: string
  /** blocked: the model refused the prompt, and retrying it unchanged will not work. */
  state: "making" | "done" | "failed" | "blocked"
  src?: string
  /** From 0 to 1. Leave it out if unknown. */
  progress?: number
}

/** One generation: one prompt, one set of options, one to four images. */
export type Run = { id: string; prompt: string; look: Look; modelId?: string; pictures: Picture[] }

export type ImageRequest = {
  prompt: string
  look: Look
  modelId?: string
  /** A reference image uploaded by the user. */
  uploads: File[]
  /** Ids of generated images used as references. */
  from: string[]
}

/** The screen only shows `runs` and calls these functions. If a function returns a Promise the screen waits, and on failure reports it and keeps everything. */
export type ImageScreenProps = {
  brand: { name: string; mark: ReactNode }
  /** Leave it out when people do not sign in. */
  account?: { name: string; src?: string; actions: MenuAction[] }
  /** Newest first. */
  runs: Run[]
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** Create the new run with this exact `id` before the Promise resolves. If it fails, do not create it. */
  onCreate: (id: string, request: ImageRequest) => Done
  /** Keeps the finished images and drops the unfinished ones. */
  onStop: (run: string) => void
  /** Redoes just the one failed image. */
  onAgain: (run: string, picture: string) => void
  onRemove: (run: string, picture: string) => Done
  onRemoveRun: (run: string) => Done
  onDownload: (picture: Picture, run: Run) => Done
  /** The greeting when there are no images yet, and a few prompts that can be pressed. */
  welcome: { title: string; ideas?: string[] }
  prompt?: Pick<PromptInputProps, "models" | "modelId" | "onModelChange" | "quotaLeft" | "placeholder">
  startLook?: Look
  /** Out of runs: locks the composer, `banner` says why. */
  locked?: boolean
  banner?: ReactNode
  text?: ImageScreenText
}

export type Held = PromptFile & { file?: File; from?: string }

export const ratios: Ratio[] = ["1:1", "4:3", "3:4", "16:9", "9:16"]
export const aspect: Record<Ratio, string> = { "1:1": "aspect-square", "3:4": "aspect-3/4", "4:3": "aspect-4/3", "9:16": "aspect-9/16", "16:9": "aspect-video" }
/** Width divided by height. */
export const wideness = (r: Ratio) => { const [w, h] = r.split(":").map(Number); return w / h }
