import { Button } from "@/components/button/button"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button tone="solid">Save name</Button>
      <Button>Make a copy</Button>
      <Button tone="danger">Delete project</Button>
      <Button disabled>Not yet</Button>
    </div>
  )
}
