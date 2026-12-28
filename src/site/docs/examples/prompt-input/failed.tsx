import { useState } from "react"
import { PromptInput } from "@/components/prompt-input/prompt-input"

export default function Example() {
  const [failed, setFailed] = useState(true)
  return (
    <PromptInput
      label="Message"
      defaultValue="Plan the summer fair"
      status={failed ? "error" : "idle"}
      errorMessage="Not sent. Check your connection."
      onRetry={() => setFailed(false)}
      onSubmit={() => setFailed(true)}
    />
  )
}
