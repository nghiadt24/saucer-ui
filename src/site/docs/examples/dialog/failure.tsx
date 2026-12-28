import { Button } from "@/components/button/button"
import { Dialog } from "@/components/dialog/dialog"

const publish = () => new Promise((_, fail) => setTimeout(fail, 900))

export default function Example() {
  return (
    <Dialog
      title="Publish Spring launch?"
      description="It goes live for everyone with the link."
      confirmLabel="Publish"
      errorMessage="Not published. Check your connection and try again."
      onConfirm={publish}
      trigger={<Button>Publish</Button>}
    />
  )
}
