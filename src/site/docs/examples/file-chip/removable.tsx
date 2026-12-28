import { useState } from "react"
import { Button } from "@/components/button/button"
import { FileChip } from "@/components/file-chip/file-chip"

const all = ["q4-report.pdf", "floor-plan.fig"]

export default function Example() {
  const [files, setFiles] = useState(all)
  return (
    <div className="flex min-h-10 flex-wrap items-center justify-center gap-2">
      {files.map((file) => (
        <FileChip key={file} name={file} onRemove={() => setFiles(files.filter((f) => f !== file))} />
      ))}
      {!files.length && <Button onClick={() => setFiles(all)}>Put files back</Button>}
    </div>
  )
}
