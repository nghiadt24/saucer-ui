import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"

export type LoadingProps = {
  loading: boolean
  /** What is loading, such as "Loading projects". */
  label: string
  /** Shape of one item. stack: a card with stacked photos. photo: a card with one photo. row: a line in a list. */
  shape?: "stack" | "photo" | "row"
  /** How many placeholders. A single one fills the width it is given. */
  count?: number
  /** The real content, shown when loading is done. */
  children: ReactNode
}

/** Frames with the same shape as the real cards. A band of light runs across them, then each frame dissolves to show its card. */
export function Loading({ shape = "stack", count = 6, ...rest }: LoadingProps) {
  return (
    <Hold {...rest} wait={(leaving) => (
      <Places shape={shape} count={count}>
        {(i) => (
          <Sweep key={i} at={i} leaving={leaving} className={shape === "row" ? "rounded-2xl bg-card" : "rounded-tray"}>
            {shape === "row" ? <Row i={i} /> : <Card i={i} stack={shape === "stack"} />}
          </Sweep>
        )}
      </Places>
    )} />
  )
}

/** Faster than WAIT shows nothing. Once shown, it stays at least until LEAST so it doesn't flash. */
const WAIT = 200
const LEAST = 700

/** on: waiting. leaving: the real content is underneath and the placeholder is on its way out. off: done. */
function useLoading(loading: boolean, layer: RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<"on" | "leaving" | "off">(loading ? "on" : "off")
  const since = useRef(0)
  if (loading && phase !== "on") setPhase("on")

  useEffect(() => { if (loading) since.current = performance.now() }, [loading])
  useEffect(() => {
    if (loading || phase !== "on") return
    const gone = performance.now() - since.current
    const quick = gone < WAIT
    const timer = setTimeout(() => setPhase(quick ? "off" : "leaving"), quick ? 0 : Math.max(0, LEAST - gone))
    return () => clearTimeout(timer)
  }, [loading, phase])
  useEffect(() => {
    if (phase !== "leaving") return
    let current = true
    // The waiting loop never finishes, so only wait for the leaving animations.
    const going = layer.current?.getAnimations({ subtree: true }).filter((a) => a instanceof CSSTransition) ?? []
    Promise.allSettled(going.map((a) => a.finished)).then(() => current && setPhase("off"))
    return () => { current = false }
  }, [phase, layer])
  return phase
}

/** Loops while waiting. Every element shares one start time, so they stay in step. Still when motion is reduced. */
function useLoop<T extends HTMLElement>(frames: Keyframe[], duration: number, delay = 0) {
  const ref = useRef<T>(null)
  const latest = useRef(frames)
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const loop = ref.current?.animate(latest.current, { duration, iterations: Infinity })
    if (loop) loop.startTime = delay
    return () => loop?.cancel()
  }, [duration, delay])
  return ref
}

/** The real content lies underneath. The placeholder covers the same spot, then dissolves. */
function Hold({ loading, label, children, wait }: Pick<LoadingProps, "loading" | "label" | "children"> & { wait: (leaving: boolean) => ReactNode }) {
  const layer = useRef<HTMLDivElement>(null)
  const phase = useLoading(loading, layer)
  return (
    <div aria-busy={phase === "on"} className="relative min-w-0">
      <span role="status" className="sr-only">{phase === "on" ? label : ""}</span>
      {phase !== "on" && children}
      {phase !== "off" && (
        <div
          ref={layer}
          aria-hidden
          className={cn("pointer-events-none transition-opacity delay-200 duration-200 starting:opacity-0 motion-reduce:transition-none", phase === "leaving" && "absolute inset-x-0 top-0")}
        >
          {wait(phase === "leaving")}
        </div>
      )}
    </div>
  )
}

/** Lays items out like the real card grid or list. */
function Places({ shape, count, children }: { shape: NonNullable<LoadingProps["shape"]>; count: number; children: (i: number) => ReactNode }) {
  const all = Array.from({ length: count }, (_, i) => children(i))
  if (shape === "row") return <div className="rounded-tray border bg-muted p-1"><div className="rounded-field bg-card p-1 shadow-1">{all}</div></div>
  return <div className={cn("grid gap-4", count > 1 && "grid-cols-[repeat(auto-fill,minmax(min(100%,--spacing(72)),1fr))]")}>{all}</div>
}

/** Each item leaves a beat after the one before. */
const inTurn = (i: number) => ({ transitionDelay: `${Math.min(i, 8) * 60}ms` })

/** Bars that stand in for text, with different lengths so they look like real names. */
const wide = ["w-3/5", "w-2/5", "w-1/2", "w-3/4", "w-2/3"]

const bar = "block rounded-lg bg-border"

function Sweep({ at, leaving, className, children }: { at: number; leaving: boolean; className: string; children: ReactNode }) {
  const light = useLoop<HTMLSpanElement>([{ backgroundPosition: "-100% 0" }, { backgroundPosition: "200% 0", offset: 0.6 }, { backgroundPosition: "200% 0" }], 1900, at * 130)
  return (
    <div style={inTurn(at)} className={cn("relative overflow-clip transition duration-300 ease-soft motion-reduce:transition-none", className, leaving && "scale-103 opacity-0")}>
      {children}
      <span ref={light} className="absolute inset-0 bg-size-[50%_100%] bg-position-[-100%_0] bg-no-repeat bg-linear-to-r from-transparent via-foreground/10 to-transparent" />
    </div>
  )
}

function Card({ i, stack }: { i: number; stack: boolean }) {
  const sheet = "absolute inset-x-[11%] bottom-[-8%] aspect-4/3 origin-bottom rounded-control border-2 border-card bg-border"
  return (
    <div className="relative isolate rounded-tray border bg-muted p-1">
      {stack ? (
        <div className="relative aspect-3/2">
          <span className={cn(sheet, "-rotate-4")} /><span className={cn(sheet, "rotate-4")} /><span className={sheet} />
        </div>
      ) : <div className="aspect-4/3 rounded-field bg-border" />}
      <div className={cn("relative flex h-15 flex-col justify-center gap-2 pl-4", stack && "rounded-field bg-card shadow-1")}>
        <span className={cn(bar, "h-3.5", wide[i % wide.length])} />
        <span className={cn(bar, "h-2.5 w-1/4")} />
      </div>
    </div>
  )
}

function Row({ i }: { i: number }) {
  return (
    <div className="flex h-15 items-center gap-3 px-3">
      <span className="size-10 rounded-control bg-border" />
      <span className="flex flex-1 flex-col gap-2">
        <span className={cn(bar, "h-3.5", wide[i % wide.length])} />
        <span className={cn(bar, "h-2.5 w-1/4")} />
      </span>
    </div>
  )
}
