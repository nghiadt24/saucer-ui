import { Bold, Italic, Link } from "lucide-react"
import { IconButton } from "@/components/icon-button/icon-button"
import { Tooltip, TooltipGroup } from "@/components/tooltip/tooltip"

export default function Example() {
  return (
    <TooltipGroup>
      <div role="toolbar" aria-label="Formatting" className="flex gap-1">
        <Tooltip shortcut="⌘B"><IconButton aria-label="Bold"><Bold aria-hidden /></IconButton></Tooltip>
        <Tooltip shortcut="⌘I"><IconButton aria-label="Italic"><Italic aria-hidden /></IconButton></Tooltip>
        <Tooltip shortcut="⌘K"><IconButton aria-label="Add link"><Link aria-hidden /></IconButton></Tooltip>
      </div>
    </TooltipGroup>
  )
}
