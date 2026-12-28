import { FileChip } from "@/components/file-chip/file-chip"

export default function Example() {
  return (
    <div className="flex max-w-full flex-wrap justify-center gap-2">
      <FileChip name="summer-fair-brief.pdf" />
      <FileChip name="stall-positions-with-notes-from-the-council-final.pdf" />
    </div>
  )
}
