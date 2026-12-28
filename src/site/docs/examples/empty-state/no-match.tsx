import { SearchX, X } from "lucide-react"
import { EmptyState } from "@/components/empty-state/empty-state"

export default function Example() {
  return (
    <EmptyState
      icon={<SearchX />}
      title="No projects match"
      note="Try a shorter word, or clear the filters."
      actions={[{ id: "clear", name: "Clear filters", icon: <X />, onSelect: () => {} }]}
    />
  )
}
