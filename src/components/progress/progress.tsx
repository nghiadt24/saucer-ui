import { useEffect, useId, useRef } from "react"
import { cn } from "@/lib/utils"

export type ProgressProps = {
  /** What is being done. */
  label: string
  /** From 0 to 1. Leave it out if the remaining time is unknown. */
  value?: number
  /** A second line: how much is done, how long is left, or why it failed. */
  note?: string
  tone?: "neutral" | "success" | "danger"
  /** Shows only the bar. Screen readers still read the name. */
  bare?: boolean
}

const TICKS = 28
const fill = { neutral: "bg-signal", success: "bg-success", danger: "bg-destructive" }

/** A row of upright ticks. As progress advances they pop up tall, one after another. */
export function Progress({ label, value, note, tone = "neutral", bare }: ProgressProps) {
  const row = useRef<HTMLSpanElement>(null)
  const id = useId()
  const unknown = value === undefined
  const part = Math.min(1, Math.max(0, value || 0))
  // Until it is really done, never show 100% or light every tick.
  const percent = part < 1 ? Math.min(99, Math.round(part * 100)) : 100
  const on = part < 1 ? Math.min(TICKS - 1, Math.ceil(part * TICKS)) : TICKS

  useEffect(() => {
    if (!unknown || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const runs = [...(row.current?.children ?? [])].map((tick, i) =>
      tick.animate({ scale: ["1 0.6", "1 1", "1 0.6"], opacity: [0.3, 1, 0.3] }, { duration: 1100, delay: i * 45 - 1300, iterations: Infinity, easing: "ease-in-out" }))
    return () => runs.forEach((run) => run.cancel())
  }, [unknown])

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={unknown ? undefined : percent}
      aria-describedby={note && !bare ? id : undefined}
      className="@container w-full min-w-0"
    >
      <span className="flex items-center gap-x-4 gap-y-1.5 text-sm font-medium @max-md:flex-wrap">
        {!bare && <span title={label} className="max-w-1/2 shrink-0 truncate @max-md:max-w-3/4">{label}</span>}
        <span ref={row} className="flex h-5 min-w-0 flex-1 items-center justify-between @max-md:order-last @max-md:basis-full">
          {Array.from({ length: TICKS }, (_, i) => (
            <span
              key={i}
              // Newly lit ticks follow one another. Old ones stay still.
              style={{ transitionDelay: `${Math.max(0, i - on + 4) * 12}ms` }}
              className={cn(
                "h-full w-1 rounded-sm transition duration-350 ease-spring motion-reduce:transition-none",
                unknown ? "scale-y-60 bg-signal opacity-35" : i < on ? fill[tone] : "scale-y-60 bg-border",
              )}
            />
          ))}
        </span>
        {!bare && !unknown && <span className="ml-auto w-9 shrink-0 text-end text-muted-foreground tabular-nums">{percent}%</span>}
      </span>
      {note && !bare && <p id={id} className={cn("pt-1.5 text-sm text-pretty tabular-nums", tone === "danger" ? "text-destructive" : "text-muted-foreground")}>{note}</p>}
    </div>
  )
}
