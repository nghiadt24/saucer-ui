import { useEffect, useState } from "react"
import { PromptInput, type PromptFile, type PromptStatus } from "@/components/prompt-input/prompt-input"

const models = [
  { id: "quick", name: "Quick", hint: "Short answers" },
  { id: "deep", name: "Deep", hint: "Takes its time" },
]

export default function Example() {
  const [status, setStatus] = useState<PromptStatus>("idle")
  const [files, setFiles] = useState<PromptFile[]>([{ id: "brief", name: "brief.pdf" }])
  const [modelId, setModelId] = useState("quick")

  // Stands in for your API. Remove it and set the status from your own request.
  useEffect(() => {
    if (status !== "running") return
    const wait = setTimeout(() => setStatus("idle"), 2500)
    return () => clearTimeout(wait)
  }, [status])

  return (
    <PromptInput
      label="Message"
      placeholder="Ask for a first draft"
      status={status}
      onSubmit={() => {
        setFiles([])
        setStatus("running")
      }}
      onStop={() => setStatus("idle")}
      models={models}
      modelId={modelId}
      onModelChange={setModelId}
      quotaLeft={0.57}
      files={files}
      onFilesAdd={(added) => setFiles([...files, ...added.map((f) => ({ id: crypto.randomUUID(), name: f.name }))])}
      onFileRemove={(id) => setFiles(files.filter((f) => f.id !== id))}
    />
  )
}
