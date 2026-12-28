import { Bell, Plus, Users } from "lucide-react"
import { IconButton } from "@/components/icon-button/icon-button"

export default function Example() {
  return (
    <div className="flex gap-1">
      <IconButton aria-label="Notifications"><Bell aria-hidden /></IconButton>
      <IconButton aria-label="Members"><Users aria-hidden /></IconButton>
      <IconButton aria-label="Add" tone="solid"><Plus aria-hidden /></IconButton>
    </div>
  )
}
