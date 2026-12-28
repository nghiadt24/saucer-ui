import type { ReactNode } from "react"
import { Button } from "@/components/button/button"
import { Film, Page, Picture } from "@/lib/pictures"
import { cn } from "@/lib/utils"

export type EmptyAction = {
  id: string
  name: string
  icon?: ReactNode
  onSelect: () => void
  /** Working: locks the other actions. */
  busy?: boolean
}

export type EmptyStateProps = {
  /** Why it is empty. */
  title: string
  /** What to do about it. */
  note?: string
  /** Leave it out for a drawn photo. Pass an icon to replace the photo, such as a magnifier when nothing is found. */
  icon?: ReactNode
  /** Main action first. Leave it out when the reader can't do anything. */
  actions?: EmptyAction[]
}

const print = "absolute top-6 left-1/2 -ml-20 h-30 w-40 origin-bottom overflow-clip rounded-control border-4 border-card outline outline-border bg-card shadow-1 transition ease-pop starting:translate-x-0 starting:translate-y-10 starting:rotate-0 starting:opacity-0 motion-reduce:transition-none"

/** Sits directly on the page, not on a card. A photo, a page of text and a film clip in a stack. They fan out when the main button is pointed at. */
export function EmptyState({ icon, ...rest }: EmptyStateProps) {
  return (
    <Frame {...rest}>
      <div className="relative mx-auto h-40 w-full max-w-80">
        <div className={cn(print, "-translate-x-12 translate-y-1 -rotate-8 duration-600 group-has-[[data-first]:is(:hover,:focus-visible,[aria-busy=true])]/empty:-translate-x-16 group-has-[[data-first]:is(:hover,:focus-visible,[aria-busy=true])]/empty:-rotate-12")}><Page /></div>
        <div className={cn(print, "translate-x-12 translate-y-1 rotate-8 duration-700 group-has-[[data-first]:is(:hover,:focus-visible,[aria-busy=true])]/empty:translate-x-16 group-has-[[data-first]:is(:hover,:focus-visible,[aria-busy=true])]/empty:rotate-12")}><Film /></div>
        <div className={cn(print, "duration-500 group-has-[[data-first]:is(:hover,:focus-visible,[aria-busy=true])]/empty:-translate-y-3")}>
          {icon ? <span className="grid size-full place-items-center bg-accent text-muted-foreground [&_svg]:size-10">{icon}</span> : <Picture />}
        </div>
      </div>
    </Frame>
  )
}

/** Picture, title, one sentence, buttons. The picture reacts when the main button is pointed at or working. */
function Frame({ title, note, actions = [], children }: Omit<EmptyStateProps, "icon"> & { children: ReactNode }) {
  const busy = actions.some((a) => a.busy)
  return (
    <section className="group/empty mx-auto flex w-full max-w-md flex-col items-center py-8 text-center">
      <div aria-hidden className="pointer-events-none w-full select-none">{children}</div>
      <h2 className="pt-6 text-xl font-semibold text-balance wrap-break-word">{title}</h2>
      {note && <p className="max-w-sm pt-2 text-base text-balance wrap-break-word text-muted-foreground">{note}</p>}
      {actions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 pt-6">
          {actions.map((a, i) => (
            <Button key={a.id} data-first={i === 0 || undefined} tone={i === 0 ? "solid" : "plain"} busy={a.busy} disabled={busy && !a.busy} onClick={a.onSelect} className="[&_svg]:size-4.5">
              {a.icon}
              {a.name}
            </Button>
          ))}
        </div>
      )}
    </section>
  )
}
