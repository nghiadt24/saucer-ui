import { Bold, House, Image, Italic, Link, List, Paperclip, Search, Settings } from "lucide-react"
import { useState } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { Tooltip, TooltipGroup, type TooltipProps } from "./tooltip"

export const states: { name: string; props: TooltipProps }[] = [
  { name: "With shortcut", props: { shortcut: "⌘K", children: <IconButton aria-label="Search"><Search aria-hidden /></IconButton> } },
  { name: "Name only", props: { children: <IconButton aria-label="Settings"><Settings aria-hidden /></IconButton> } },
  { name: "Long name", props: { shortcut: "⌘⇧U", children: <IconButton aria-label="Attach a photo, document or recording"><Paperclip aria-hidden /></IconButton> } },
]

const tools = [
  { name: "Bold", shortcut: "⌘B", icon: Bold },
  { name: "Italic", shortcut: "⌘I", icon: Italic },
  { name: "List", shortcut: "⌘⇧8", icon: List },
  { name: "Insert link", shortcut: "⌘K", icon: Link },
  { name: "Image", icon: Image },
]
const places = [
  { name: "Home", icon: House },
  { name: "Search", shortcut: "⌘K", icon: Search },
  { name: "Settings", shortcut: "⌘,", icon: Settings },
]

export function Live() {
  const [on, setOn] = useState<string[]>([])
  const flip = (name: string) => setOn((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]))
  return (
    <div className="flex h-72 rounded-field border">
      <nav aria-label="Sidebar" className="flex flex-col gap-1 border-r p-2">
        <TooltipGroup side="right">
          {places.map(({ name, shortcut, icon: Icon }) => (
            <Tooltip key={name} shortcut={shortcut}><IconButton aria-label={name}><Icon aria-hidden /></IconButton></Tooltip>
          ))}
        </TooltipGroup>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col justify-end gap-3 p-3">
        <p className={["text-pretty", on.includes("Bold") && "font-bold", on.includes("Italic") && "italic"].filter(Boolean).join(" ")}>Hover over a button, then glide along the whole bar.</p>
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1">
          <TooltipGroup>
            {tools.map(({ name, shortcut, icon: Icon }) => (
              <Tooltip key={name} shortcut={shortcut}>
                <IconButton aria-label={name} aria-pressed={on.includes(name)} onClick={() => flip(name)} className="aria-pressed:bg-accent aria-pressed:text-foreground"><Icon aria-hidden /></IconButton>
              </Tooltip>
            ))}
          </TooltipGroup>
        </div>
      </div>
    </div>
  )
}
