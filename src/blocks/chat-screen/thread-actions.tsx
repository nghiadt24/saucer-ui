import { Pencil, Trash2 } from "lucide-react"
import type { MenuAction } from "@/components/action-menu/action-menu"
import type { PromptInputProps } from "@/components/prompt-input/prompt-input"
import type { Thread } from "./thread"
import type { ChatState } from "./use-chat-screen"

export function threadActions(state: ChatState, thread: Thread): MenuAction[] {
  const { text } = state
  return [
    { id: "rename", name: text.rename, icon: <Pencil />, onSelect: () => state.setRenaming(thread) },
    { id: "remove", name: text.remove, icon: <Trash2 />, danger: true, warning: text.removeWarning, onSelect: () => state.remove(thread) },
  ]
}

/** The part of the composer shared by the home page and a chat. */
export function promptOf(state: ChatState, id: string): Pick<PromptInputProps, "models" | "modelId" | "onModelChange" | "quotaLeft" | "placeholder" | "errorMessage" | "files" | "onFilesAdd" | "onFileRemove"> {
  const { attach = true, ...rest } = state.prompt ?? {}
  if (!attach) return rest
  return { ...rest, files: state.files[id] ?? [], onFilesAdd: (list) => state.addFiles(id, list), onFileRemove: (file) => state.dropFile(id, file) }
}
