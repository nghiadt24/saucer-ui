import { useState } from "react"
import { Button } from "@/components/button/button"
import { Reveal } from "@/lib/reveal"
import { Toaster, useToast, type ToastProps } from "./toast"

const nothing = () => {}

export const states: { name: string; props: ToastProps }[] = [
  { name: "Success", props: { message: { title: "Your changes are saved" }, left: 3, total: 4 } },
  { name: "With undo", props: { message: { title: "3 files deleted", detail: "From the Spring launch project.", action: { label: "Undo", onClick: nothing } }, left: 5, total: 8 } },
  { name: "Error", props: { message: { tone: "error", title: "The invite was not sent", detail: "Check your connection and try again.", action: { label: "Try again", onClick: nothing } } } },
  { name: "Error without a button", props: { message: { tone: "error", title: "The file is too large", detail: "Each file can be 50 MB at most." } } },
  { name: "Long text", props: { message: { title: "24 files moved to the Year-end customer conference planning project", detail: "Members of that project can see them right away.", action: { label: "Undo", onClick: nothing } }, left: 7, total: 8 } },
]

/** A mock app screen, so toasts stay inside each light and dark copy. */
export function Live() {
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  return (
    <div ref={setFrame} className="relative h-128 overflow-clip rounded-field border bg-background p-5 contain-layout">
      {frame && <Toaster container={frame}><Files /></Toaster>}
    </div>
  )
}

const names = ["home-page-design.fig", "meeting-notes.docx", "product-photos.zip"]

function Files() {
  const toast = useToast()
  const [here, setHere] = useState(true)
  const remove = () => {
    setHere(false)
    toast({
      title: "3 files deleted",
      detail: "From the Spring launch project.",
      action: { label: "Undo", onClick: () => { setHere(true); return { title: "3 files restored" } } },
    })
  }
  const invite = () =>
    toast({
      tone: "error",
      title: "The invite was not sent",
      detail: "Check your connection and try again.",
      action: { label: "Try again", onClick: () => ({ title: "Invite sent to Ana" }) },
    })
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => toast({ title: "Your changes are saved" })}>Save</Button>
        <Button onClick={here ? remove : () => setHere(true)}>{here ? "Delete 3 files" : "Add files back"}</Button>
        <Button onClick={invite}>Invite Ana</Button>
      </div>
      <Reveal open={here}>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {names.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </Reveal>
    </div>
  )
}
