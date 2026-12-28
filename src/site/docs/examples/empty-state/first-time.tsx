import { FolderPlus, Upload } from "lucide-react"
import { EmptyState } from "@/components/empty-state/empty-state"

export default function Example() {
  return (
    <EmptyState
      title="No projects yet"
      note="Start one, or bring in photos you already have."
      actions={[
        { id: "new", name: "New project", icon: <FolderPlus />, onSelect: () => {} },
        { id: "upload", name: "Upload photos", icon: <Upload />, onSelect: () => {} },
      ]}
    />
  )
}
