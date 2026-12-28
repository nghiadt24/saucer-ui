import { useEffect, useRef, useState, type ComponentType } from "react"
import blossom from "@/site/photos/blossom.webp"
import bottles from "@/site/photos/bottles.webp"
import cups from "@/site/photos/cups.webp"
import room from "@/site/photos/room.webp"
import type { FileUploadProps, UploadFile } from "./use-file-upload"

const nothing = () => {}
const base: FileUploadProps = { files: [], onAdd: nothing, onRemove: nothing, onRetry: nothing, accept: "image/*,.pdf,.xlsx,.docx", maxSize: 20e6, hint: "Images, PDF, Word or Excel" }
const photos: UploadFile[] = [
  { id: "1", name: "stoneware-cup-set.webp", size: 2.4e6, status: "done", preview: cups },
  { id: "2", name: "face-wash-set-second-shoot-final-cut.webp", size: 5.1e6, status: "uploading", progress: 0.58, preview: bottles },
  { id: "3", name: "living-room.webp", size: 8.8e6, status: "uploading", progress: 0.21, preview: room },
  { id: "4", name: "cherry-branch.webp", size: 3.2e6, status: "waiting", preview: blossom },
]
const papers: UploadFile[] = [
  { id: "a", name: "apartment-lease.pdf", size: 1.2e6, status: "done" },
  { id: "b", name: "customer-list-december-2026.xlsx", size: 640e3, status: "failed", progress: 0.64, error: "Connection lost" },
  { id: "c", name: "interview-notes.docx", size: 88e3, status: "done" },
]

export const states: { name: string; props: FileUploadProps }[] = [
  { name: "Uploading photos", props: { ...base, files: photos } },
  { name: "Documents, one failed", props: { ...base, files: papers } },
  { name: "No files yet", props: base },
  { name: "All done", props: { ...base, files: photos.slice(0, 2).map((f) => ({ ...f, status: "done" as const })) } },
  { name: "Disabled", props: { ...base, disabled: true } },
]

/** Stands in for a server: two files at once, a file with "fail" in its name fails the first time. */
export function Live({ component: FileUpload }: { component: ComponentType<FileUploadProps> }) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const count = useRef(0)
  const tried = useRef(new Set<string>())
  const busy = files.some((f) => f.status === "waiting" || f.status === "uploading")
  useEffect(() => {
    if (!busy) return
    const timer = setInterval(() => setFiles((now) => {
      let lanes = 2
      return now.map((f) => {
        if ((f.status !== "waiting" && f.status !== "uploading") || lanes-- <= 0) return f
        const progress = Math.min(1, (f.progress ?? 0) + 0.04 + (f.name.length % 5) * 0.012)
        if (f.name.includes("fail") && progress > 0.6 && !tried.current.has(f.id)) return { ...f, status: "failed", progress }
        return { ...f, progress, status: progress === 1 ? "done" : "uploading" }
      })
    }), 120)
    return () => clearInterval(timer)
  }, [busy])
  return (
    <FileUpload
      {...base}
      maxFiles={12}
      files={files}
      onAdd={(list) => setFiles((now) => [...now, ...list.map((f): UploadFile => ({ id: `t${++count.current}`, name: f.name, size: f.size, status: "waiting", preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined }))])}
      onRemove={(id) => setFiles((now) => now.filter((f) => f.id !== id))}
      onRetry={(id) => { tried.current.add(id); setFiles((now) => now.map((f) => (f.id === id ? { ...f, status: "waiting", progress: 0 } : f))) }}
    />
  )
}
