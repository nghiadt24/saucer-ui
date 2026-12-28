import { useState, type ComponentType } from "react"
import type { PromptFile, PromptInputProps, PromptStatus } from "./use-prompt-input"

const models = [
  { id: "fast", name: "Fast", hint: "Questions, small edits" },
  { id: "balanced", name: "Balanced", hint: "Good for most work" },
  { id: "deep", name: "Deep reasoning", hint: "Long, multi-step analysis" },
]
const files = [
  { id: "1", name: "quarter-4-report.pdf" },
  { id: "2", name: "customer-interview-notes-december-final-version.docx" },
]
const long =
  "Read the quarter 4 report and the interview notes, then give the three most common reasons customers leave. Add one quote and one thing to try next month to each."
const base: PromptInputProps = { models, modelId: "balanced", quotaLeft: 0.57, onFilesAdd: () => {}, onFileRemove: () => {} }

export const states: { name: string; props: PromptInputProps }[] = [
  { name: "Empty", props: base },
  { name: "Writing", props: { ...base, defaultValue: "Summarise this morning's meeting" } },
  { name: "Long, with files", props: { ...base, defaultValue: long, files } },
  { name: "Replying", props: { ...base, status: "running", defaultValue: "Summarise this morning's meeting" } },
  { name: "Error", props: { ...base, status: "error", onRetry: () => {}, defaultValue: "Summarise this morning's meeting" } },
  { name: "Disabled", props: { ...base, status: "disabled", placeholder: "Today's quota is used up", quotaLeft: 0 } },
]

export function Live({ component: Component }: { component: ComponentType<PromptInputProps> }) {
  const [text, setText] = useState("")
  const [picked, setPicked] = useState<PromptFile[]>([])
  const [modelId, setModelId] = useState("balanced")
  const [status, setStatus] = useState<PromptStatus>("idle")
  return (
    <Component
      models={models}
      quotaLeft={0.57}
      value={text}
      onValueChange={setText}
      files={picked}
      onFilesAdd={(list) => setPicked((now) => [...now, ...list.map((f) => ({ id: crypto.randomUUID(), name: f.name }))])}
      onFileRemove={(id) => setPicked((now) => now.filter((f) => f.id !== id))}
      modelId={modelId}
      onModelChange={setModelId}
      status={status}
      onSubmit={() => {
        setText("")
        setPicked([])
        setStatus("running")
      }}
      onStop={() => setStatus("idle")}
    />
  )
}
