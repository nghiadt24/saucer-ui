import { Pencil } from "lucide-react"
import { ProjectCard } from "@/components/project-card/project-card"

export default function Example() {
  return (
    <div className="mx-auto w-full max-w-72">
      <ProjectCard name="Summer fair" note="No pictures yet" onOpen={() => {}} actions={[{ id: "rename", name: "Rename", icon: <Pencil />, onSelect: () => {} }]} />
    </div>
  )
}
