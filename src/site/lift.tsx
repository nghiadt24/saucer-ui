import { useState } from "react"
import { Button } from "@/components/button/button"
import { Switch } from "@/components/switch/switch"
import { useToast } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import { Scenery } from "./scenery"

/** Lift the sheet off the tray to see the two layers. */
export function Lift({ heading }: { heading: string }) {
  const [up, setUp] = useState(false)
  const toast = useToast()
  return (
    <div className="grid items-center gap-x-12 gap-y-14 lg:grid-cols-[1fr_1.35fr]">
      <div className="flex flex-col gap-6">
        <h2 className={heading}>The sheet is for reading. The tray is for doing.</h2>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">Content always sits on the upper layer and actions on the lower one. Dialogs, toasts and prompts share that habit, so people find the button in the same place every time.</p>
        <Switch label="Lift the sheet" checked={up} onCheckedChange={setUp} />
      </div>
      <div data-part="lift"><Scenery land="meadow" className="grid min-h-112 place-items-center px-4 py-10 sm:min-h-136 sm:px-10">
        <div data-tray className="relative w-full max-w-md rounded-tray border bg-muted p-1 shadow-2">
          <div aria-hidden={!up} className={cn("absolute inset-x-0 bottom-20 px-6 text-sm text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none", !up && "opacity-0")}>Tray, for actions</div>
          <div data-sheet><div className={cn("relative rounded-field border border-transparent bg-card p-5 transition duration-600 ease-pop motion-reduce:transition-none", up ? "-translate-y-16 border-border shadow-2" : "shadow-1")}>
            <p className="text-lg font-semibold">Publish Spring launch?</p>
            <p className="pt-1 text-pretty text-muted-foreground">It goes live for everyone with the link. You can take it down at any time.</p>
          </div></div>
          <div data-actions className="flex justify-end gap-2 p-2"><div><Button onClick={() => toast({ title: "Nothing was published" })}>Cancel</Button></div><div><Button tone="solid" onClick={() => toast({ title: "Spring launch published" })}>Publish</Button></div></div>
        </div>
      </Scenery></div>
    </div>
  )
}
