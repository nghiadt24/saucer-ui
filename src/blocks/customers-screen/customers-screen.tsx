import { X } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { IconButton } from "@/components/icon-button/icon-button"
import { Sheet } from "@/components/sheet/sheet"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { Actions, sections } from "./customer-details"
import { CustomerForm } from "./customer-form"
import { CustomersList } from "./customers-list"
import { useCustomers, type CustomersScreenProps } from "./use-customers"

export type { CustomersScreenProps } from "./use-customers"

/** Wide enough for the table and the panel to stand side by side. */
const ROOMY = 960

/** Place it inside `Toaster`, in a frame with a height. The detail panel stands next to the table, and the table stays lit and pressable. Up and down arrows flip through customers. */
export function CustomersScreen(props: CustomersScreenProps) {
  const state = useCustomers(props)
  const words = useWords()
  const { current, text } = state
  const root = useRef<HTMLDivElement>(null)
  const [roomy, setRoomy] = useState(true)
  useLayoutEffect(() => {
    setRoomy(root.current!.clientWidth >= ROOMY)
    const watch = new ResizeObserver(([e]) => setRoomy(e.contentRect.width >= ROOMY))
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [])
  // The panel keeps its text while closing and drops it only after it has closed.
  const [kept, setKept] = useState(current)
  if (current && current !== kept) setKept(current)
  const side = roomy && !!current
  return (
    <div ref={root} className="flex h-full min-h-0 overflow-clip">
      <div className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-8"><CustomersList state={state} brief={side} /></div>
      {roomy && (
        <div inert={!side} onTransitionEnd={(e) => { if (e.target === e.currentTarget && !side) setKept(undefined) }} className={cn("shrink-0 overflow-clip transition-[width] duration-380 ease-pop motion-reduce:transition-none", side ? "w-108" : "w-0 duration-220")}>
          {kept && (
            <aside aria-label={kept.name} onKeyDown={(e) => { if (e.key === "Escape") state.close() }} className={cn("flex h-full w-108 flex-col p-2 pl-0 transition duration-380 ease-pop motion-reduce:transition-none", !side && "translate-x-8 opacity-0 duration-180")}>
              <div className="flex min-h-0 flex-1 flex-col rounded-field border bg-muted p-1">
                <div className="flex min-h-0 flex-1 flex-col rounded-control bg-card shadow-1">
                  <div key={kept.id} className="flex shrink-0 items-center gap-3 p-2 pl-3 transition duration-300 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none">
                    <Avatar name={kept.name} src={kept.src} size="medium" />
                    <div className="min-w-0 flex-1 py-1"><h2 className="truncate text-lg/6 font-semibold">{kept.name}</h2><p className="truncate text-sm text-muted-foreground">{kept.email}</p></div>
                    <IconButton aria-label={words.close} onClick={state.close} className="cursor-pointer self-start"><X aria-hidden /></IconButton>
                  </div>
                  <div key={`${kept.id}-body`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2 *:transition *:duration-350 *:ease-pop *:nth-2:delay-40 *:nth-3:delay-80 *:nth-4:delay-120 *:starting:translate-y-4 *:starting:opacity-0 motion-reduce:*:transition-none">{sections(kept, text)}</div>
                </div>
                <div className="shrink-0 p-1 pt-2"><Actions state={state} customer={kept} /></div>
              </div>
            </aside>
          )}
        </div>
      )}
      {!roomy && kept && <Sheet title={kept.name} description={kept.email} media={<Avatar name={kept.name} src={kept.src} size="medium" />} open={!!current} onOpenChange={(open) => !open && state.close()} foot={<Actions state={state} customer={kept} />}>{sections(kept, text)}</Sheet>}
      <CustomerForm state={state} />
    </div>
  )
}
