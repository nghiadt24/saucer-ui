import { FolderPlus, Upload } from "lucide-react"
import { Button } from "@/components/button/button"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2 [&_svg]:size-4.5">
      <Button tone="solid"><FolderPlus aria-hidden />New project</Button>
      <Button><Upload aria-hidden />Upload photos</Button>
    </div>
  )
}
