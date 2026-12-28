import { Button } from "@/components/button/button"
import { Dialog } from "@/components/dialog/dialog"
import { TextField } from "@/components/text-field/text-field"

const send = () => new Promise((done) => setTimeout(done, 900))

export default function Example() {
  return (
    <Dialog
      title="Invite to North Studio"
      confirmLabel="Send invite"
      onConfirm={send}
      trigger={<Button>Invite someone</Button>}
    >
      <TextField label="Email" type="email" placeholder="mai@example.com" />
    </Dialog>
  )
}
