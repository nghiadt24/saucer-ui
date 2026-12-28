import { useState } from "react"
import { Button } from "@/components/button/button"

export default function Example() {
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    await new Promise((done) => setTimeout(done, 1200))
    setBusy(false)
  }
  return <Button tone="solid" busy={busy} onClick={save}>Save name</Button>
}
