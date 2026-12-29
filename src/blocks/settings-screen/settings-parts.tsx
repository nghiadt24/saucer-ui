import { useRef, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { useShake } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** A sheet for reading. With `foot` it lies on a tray that holds the button. */
export function Group({ title, foot, children }: { title: string; foot?: ReactNode; children: ReactNode }) {
  const sheet = <div className={cn("rounded-field bg-card px-5 pt-3 pb-5 text-card-foreground shadow-1", !foot && "border")}><h2 className="flex min-h-10 items-center pb-2 font-semibold">{title}</h2>{children}</div>
  return foot ? <div className="min-w-0 rounded-tray border bg-muted p-1">{sheet}<div className="p-1 pt-2">{foot}</div></div> : sheet
}

/** Text that was swapped for another rises into place. */
export const Swap = ({ children, className }: { children: string; className?: string }) => <span key={children} className={cn("inline-block transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none", className)}>{children}</span>

/** What went wrong stands beside the button that can try again. */
export function Tray({ note, failed, children }: { note?: string; failed?: string | false; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null)
  useShake(bar, !!failed)
  return (
    <div ref={bar} className="flex min-h-10 flex-wrap items-center justify-end gap-2">
      {failed
        ? <p role="alert" className="min-w-0 flex-1 basis-40 pl-3 text-sm text-pretty text-destructive transition duration-300 ease-pop starting:translate-y-1.5 starting:opacity-0 motion-reduce:transition-none">{failed}</p>
        : note && <p className="min-w-0 flex-1 basis-40 pl-3 text-sm text-pretty text-muted-foreground">{note}</p>}
      {children}
    </div>
  )
}

/** Rarely needed and hard to undo, so it stays quiet and last on the page. */
export function QuietAction({ name, note, label, onClick }: { name: string; note: string; label: string; onClick: () => void }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-3 px-5">
      <div className="min-w-0 flex-1 basis-48 text-sm"><p className="font-medium">{name}</p><p className="text-pretty text-muted-foreground">{note}</p></div>
      <Button onClick={onClick}>{label}</Button>
    </div>
  )
}

const bone = "block animate-pulse rounded-lg bg-muted motion-reduce:animate-none"
/** A group whose data is still on its way. */
export function Bones({ rows }: { rows: number }) {
  return (
    <div aria-hidden className="rounded-field border bg-card px-5 pt-3 pb-5 shadow-1">
      <div className="flex h-12 items-center"><span className={cn(bone, "h-4 w-24")} /></div>
      {Array.from({ length: rows }, (_, i) => <div key={i} className="flex h-14 items-center gap-3"><span className={cn(bone, "size-10 rounded-control")} /><span className={cn(bone, "h-3 flex-1")} /><span className={cn(bone, "h-3 w-14")} /></div>)}
    </div>
  )
}
