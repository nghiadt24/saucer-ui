import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type BadgeProps = {
  /** success: done, doing well. danger: broken, needs a look. active: running. neutral: everything else. */
  tone?: "neutral" | "active" | "success" | "danger"
  children: ReactNode
}

/** The marks differ in shape, so they can be read without telling colours apart. */
const marks = {
  neutral: <circle cx="5" cy="5" r="3" />,
  active: <><circle cx="5" cy="5" r="3" /><circle cx="5" cy="5" r="1" fill="currentColor" /></>,
  success: <path d="M1.8 5.4 4 7.6 8.2 2.8" />,
  danger: <path d="M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8" />,
}

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1.5 rounded-lg px-2 text-sm font-medium transition-colors duration-300 motion-reduce:transition-none",
        (tone === "neutral" || tone === "active") && "bg-border text-foreground",
        tone === "success" && "bg-success-soft text-success",
        tone === "danger" && "bg-destructive-soft text-destructive",
      )}
    >
      {/* A new mark pops in when the status changes. */}
      <svg key={tone} aria-hidden viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("size-2.5 shrink-0 transition-transform duration-350 ease-spring starting:scale-0 motion-reduce:transition-none", tone === "active" && "text-signal-ink", tone === "neutral" && "text-muted-foreground")}>{marks[tone]}</svg>
      <span className="truncate">{children}</span>
    </span>
  )
}
