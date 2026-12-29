import { useState } from "react"
import { CodeField } from "@/components/code-field/code-field"

const check = (code: string) => new Promise<boolean>((done) => setTimeout(() => done(code === "123456"), 700))

export default function Example() {
  const [code, setCode] = useState("")
  const [state, setState] = useState<"typing" | "checking" | "wrong" | "right">("typing")
  return (
    <CodeField
      className="w-full max-w-sm"
      label="6-digit code"
      value={code}
      onValueChange={(next) => { setCode(next); setState("typing") }}
      onComplete={async (full) => { setState("checking"); setState((await check(full)) ? "right" : "wrong") }}
      busy={state === "checking"}
      hint={state === "right" ? "Your email is confirmed." : "Try 123456, or anything else for an error."}
      error={state === "wrong" ? "That code isn't right. Check the newest email." : undefined}
    />
  )
}
