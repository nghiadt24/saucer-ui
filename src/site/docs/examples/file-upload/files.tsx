import { useEffect, useState } from "react"
import { FileUpload, type UploadFile } from "@/components/file-upload/file-upload"

const start: UploadFile[] = [
  { id: "1", name: "lease-agreement.pdf", size: 1.2e6, status: "done" },
  { id: "2", name: "customers-december.xlsx", size: 640e3, status: "failed", progress: 0.64, error: "Connection lost" },
]

export default function Example() {
  const [files, setFiles] = useState(start)
  const busy = files.some((f) => f.status === "uploading")

  // Stands in for your server. Set progress and status from the real upload instead.
  useEffect(() => {
    if (!busy) return
    const timer = setInterval(() => setFiles((now) => now.map((f) => {
      if (f.status !== "uploading") return f
      const progress = Math.min(1, (f.progress ?? 0) + 0.05)
      return { ...f, progress, status: progress === 1 ? "done" : "uploading" }
    })), 120)
    return () => clearInterval(timer)
  }, [busy])

  return (
    <div className="w-full max-w-lg">
      <FileUpload
        files={files}
        accept=".pdf,.xlsx,.docx"
        maxSize={20e6}
        hint="PDF, Word or Excel"
        onAdd={(added) => setFiles((now) => [...now, ...added.map((f): UploadFile => ({ id: crypto.randomUUID(), name: f.name, size: f.size, status: "uploading" }))])}
        onRemove={(id) => setFiles((now) => now.filter((f) => f.id !== id))}
        onRetry={(id) => setFiles((now) => now.map((f) => (f.id === id ? { ...f, status: "uploading", progress: 0 } : f)))}
      />
    </div>
  )
}
