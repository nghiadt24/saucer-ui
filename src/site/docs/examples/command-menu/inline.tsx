import { FileText } from "lucide-react"
import { CommandMenu } from "@/components/command-menu/command-menu"

const pages = ["Launch plan", "Meeting notes", "Price list"]

export default function Example() {
  return (
    <CommandMenu
      inline
      label="Find a document"
      placeholder="Search documents"
      groups={[{ id: "recent", name: "Recent", icon: <FileText />, items: pages.map((name) => ({ id: name, name, icon: <FileText />, onSelect: () => {} })) }]}
    />
  )
}
