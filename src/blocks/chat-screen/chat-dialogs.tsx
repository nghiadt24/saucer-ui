import { SquarePen } from "lucide-react"
import { useState } from "react"
import { CommandMenu } from "@/components/command-menu/command-menu"
import { Dialog } from "@/components/dialog/dialog"
import { TextField } from "@/components/text-field/text-field"
import type { Thread } from "./thread"
import type { ChatState } from "./use-chat-screen"

/** Opens with the search button or ⌘K. Also searches the last answer of each chat. */
export function ChatFinder({ state, open, onOpenChange }: { state: ChatState; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { text, threads } = state
  return (
    <CommandMenu
      label={text.find} open={open} onOpenChange={onOpenChange}
      groups={[
        { id: "chats", name: text.recent, items: threads.map((t) => ({ id: t.id, name: t.title, note: t.snippet, keywords: t.snippet, onSelect: () => state.open(t.id) })) },
        { id: "do", name: text.create, items: [{ id: "create", name: text.create, icon: <SquarePen />, onSelect: state.create }] },
      ]}
    />
  )
}

export function RenameChat({ state }: { state: ChatState }) {
  const { text, renaming, setRenaming } = state
  const [name, setName] = useState("")
  const [seen, setSeen] = useState<Thread | null>(null)
  if (renaming && renaming !== seen) { setSeen(renaming); setName(renaming.title) }
  if (!renaming && seen) setSeen(null)
  return (
    <Dialog
      title={text.renameTitle} confirmLabel={text.save} confirmDisabled={!name.trim()} open={!!renaming} onOpenChange={(open) => !open && setRenaming(null)}
      onConfirm={() => (renaming ? state.onRename(renaming.id, name.trim()) : undefined)}
    >
      <TextField label={text.name} value={name} onValueChange={setName} />
    </Dialog>
  )
}
