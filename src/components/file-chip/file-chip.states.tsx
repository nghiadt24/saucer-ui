import type { FileChipProps } from "./file-chip"

export const states: { name: string; props: FileChipProps }[] = [
  { name: "Removable", props: { name: "quarter-4-report.pdf", onRemove: () => {} } },
  { name: "Long name", props: { name: "december-customer-interview-notes-final-draft.docx", onRemove: () => {} } },
  { name: "View only", props: { name: "quarter-4-report.pdf" } },
]
