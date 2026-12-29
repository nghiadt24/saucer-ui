import { useState, type ComponentType } from "react"
import type { CodeFieldProps } from "./code-field"

export const states: { name: string; props: CodeFieldProps }[] = [
  { name: "Empty", props: { label: "6-digit code", hint: "We sent it to mia@example.com." } },
  { name: "Half", props: { label: "6-digit code", defaultValue: "481" } },
  { name: "Wrong", props: { label: "6-digit code", defaultValue: "481920", error: "That code isn't right. Check the newest email." } },
  { name: "Checking", props: { label: "6-digit code", defaultValue: "481920", busy: true } },
  { name: "Locked", props: { label: "PIN", length: 4, defaultValue: "12", disabled: true } },
]

/** 1234 is right. */
export function Live({ component: CodeField }: { component: ComponentType<CodeFieldProps> }) {
  const [pin, setPin] = useState("")
  const [state, setState] = useState<"" | "busy" | "wrong" | "right">("")
  const check = (code: string) => { setState("busy"); setTimeout(() => setState(code === "1234" ? "right" : "wrong"), 500) }
  return <CodeField label="Locker PIN" length={4} value={pin} onValueChange={(next) => { setPin(next); setState("") }} onComplete={check} busy={state === "busy"} hint={state === "right" ? "Open." : "Four digits, on the back of your card."} error={state === "wrong" ? "That PIN doesn't open this locker." : undefined} />
}
