import { useState, type ComponentType } from "react"
import { Button } from "@/components/button/button"
import type { ProgressProps } from "./progress"

export const states: { name: string; props: ProgressProps }[] = [
  { name: "Running", props: { label: "Rendering the launch video", value: 0.42, note: "About 3 minutes left" } },
  { name: "Time left unknown", props: { label: "Looking for duplicate photos" } },
  { name: "Done", props: { label: "Shop profile", value: 1, tone: "success", note: "All seven parts filled in" } },
  { name: "Failed", props: { label: "Importing the customer list", value: 0.64, tone: "danger", note: "Stopped at row 318: phone number missing" } },
  { name: "Just the bar", props: { label: "Read so far", value: 0.3, bare: true } },
]

export function Live({ component: Progress }: { component: ComponentType<ProgressProps> }) {
  const [step, setStep] = useState(2)
  return (
    <div className="flex flex-col gap-4 rounded-field border bg-card p-5 text-card-foreground">
      <Progress label="Opening your shop" value={step / 7} tone={step === 7 ? "success" : "neutral"} note={step === 7 ? "All done" : `${7 - step} ${step === 6 ? "task" : "tasks"} left`} />
      <div className="flex justify-end"><Button onClick={() => setStep(step === 7 ? 0 : step + 1)}>{step === 7 ? "Start over" : "Finish a task"}</Button></div>
    </div>
  )
}
