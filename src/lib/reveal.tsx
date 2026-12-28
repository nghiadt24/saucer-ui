import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"

/** Calls `done` when the element has finished animating, or right away when motion is reduced. */
export function useAfterMotion(ref: RefObject<HTMLElement | null>, active: boolean, done: () => void) {
  const latest = useRef(done)
  useEffect(() => { latest.current = done })
  useEffect(() => {
    if (!active || !ref.current) return
    let current = true
    Promise.all(ref.current.getAnimations().map((a) => a.finished)).then(() => current && latest.current(), () => {})
    return () => { current = false }
  }, [active, ref])
}

export type RevealProps = { open: boolean; className?: string; children: ReactNode }

/** Opens and closes by height. Keeps the old content until it has closed, then removes it. */
export function Reveal({ open, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [kept, setKept] = useState<ReactNode>(open ? children : null)
  if (open && kept !== children) setKept(children)
  useAfterMotion(ref, !open, () => setKept(null))
  return (
    <div
      ref={ref}
      inert={!open}
      aria-hidden={!open || undefined}
      className={cn(
        "grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-soft motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      {/* clip-margin leaves room for the focus ring of whatever is inside. */}
      <div className={cn("min-h-0 min-w-0 overflow-clip transition-[translate] duration-300 ease-pop [overflow-clip-margin:4px] motion-reduce:transition-none", !open && "-translate-y-2")}>{kept}</div>
    </div>
  )
}
