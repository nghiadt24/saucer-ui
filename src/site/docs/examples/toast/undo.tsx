import { Button } from "@/components/button/button"
import { useToast } from "@/components/toast/toast"

export default function Example() {
  const toast = useToast()
  return (
    <Button
      onClick={() =>
        toast({
          title: "Moved 3 files to trash",
          action: { label: "Undo", onClick: () => ({ title: "Files restored" }) },
        })
      }
    >
      Move 3 files to trash
    </Button>
  )
}
