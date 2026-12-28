import { Settings } from "lucide-react"
import { IconButton } from "@/components/icon-button/icon-button"
import { Tooltip } from "@/components/tooltip/tooltip"

export default function Example() {
  return (
    <Tooltip side="right">
      <IconButton aria-label="Settings"><Settings aria-hidden /></IconButton>
    </Tooltip>
  )
}
