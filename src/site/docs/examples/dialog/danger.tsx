import { Button } from "@/components/button/button"
import { Dialog } from "@/components/dialog/dialog"

export default function Example() {
  return (
    <Dialog
      tone="danger"
      title="Delete Spring launch?"
      description="All 24 files go with it. This can't be undone."
      confirmLabel="Delete project"
      onConfirm={() => {}}
      trigger={<Button>Delete project</Button>}
    />
  )
}
