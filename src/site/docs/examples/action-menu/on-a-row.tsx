import { Copy, Pencil, Trash2 } from "lucide-react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { useToast } from "@/components/toast/toast"

export default function Example() {
  const toast = useToast()
  return (
    <div className="flex w-full max-w-72 items-center justify-between gap-2">
      <span className="truncate font-medium">Spring launch</span>
      <ActionMenu
        label="Spring launch"
        actions={[
          { id: "rename", name: "Rename", icon: <Pencil />, onSelect: () => toast({ title: "Rename chosen" }) },
          { id: "copy", name: "Duplicate", icon: <Copy />, onSelect: () => toast({ title: "Duplicate chosen" }) },
          {
            id: "delete",
            name: "Delete",
            icon: <Trash2 />,
            danger: true,
            warning: "Every file inside goes with it.",
            onSelect: () => toast({ title: "Spring launch deleted" }),
          },
        ]}
      />
    </div>
  )
}
