import { useState } from "react"
import { Button } from "@/components/button/button"
import { TextField } from "@/components/text-field/text-field"

export default function Example() {
  const [email, setEmail] = useState("mai@")
  const [error, setError] = useState<string>()
  return (
    <form
      noValidate
      className="flex w-full max-w-sm flex-col items-start gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setError(/^\S+@\S+\.\S+$/.test(email) ? undefined : "Add the part after @, like example.com.")
      }}
    >
      <TextField className="w-full" label="Email" type="email" value={email} onValueChange={setEmail} hint="We send the invite here." error={error} />
      <Button type="submit" tone="solid">Send invite</Button>
    </form>
  )
}
