import { Copy, Trash2 } from "lucide-react"
import { ProjectCard } from "@/components/project-card/project-card"

// A drawn cover, so the example runs without files. Use your own image addresses.
const cover = (sky: string, hill: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${sky}"/><circle cx="290" cy="90" r="34" fill="white" opacity=".8"/><path d="M0 210Q110 130 220 200T400 170V300H0Z" fill="${hill}"/></svg>`)}`
const covers = [cover("skyblue", "seagreen"), cover("peachpuff", "sienna"), cover("thistle", "rebeccapurple")]

export default function Example() {
  return (
    <div className="mx-auto w-full max-w-72">
      <ProjectCard
        name="Spring launch"
        note="Edited today"
        covers={covers}
        onOpen={() => {}}
        actions={[
          { id: "copy", name: "Duplicate", icon: <Copy />, onSelect: () => {} },
          { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Its files go with it.", onSelect: () => {} },
        ]}
      />
    </div>
  )
}
