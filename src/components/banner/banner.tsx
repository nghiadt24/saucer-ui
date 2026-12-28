import { CircleAlert, CircleCheck, Info, X } from "lucide-react"
import { useState, type ReactNode } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type BannerProps = {
  title: string
  /** One sentence: what is about to happen, or what to do. */
  children?: ReactNode
  tone?: "neutral" | "success" | "danger"
  /** Replaces the built-in icon: another icon, an image, an avatar. */
  media?: ReactNode
  /** How much is used, from 0 to 1. Good for quotas, storage and progress. */
  meter?: number
  /** One or two buttons. */
  action?: ReactNode
  /** Pass it to show a close button. The banner closes itself. The app only has to remember that it was closed. */
  onClose?: () => void
}

const icons = { neutral: Info, success: CircleCheck, danger: CircleAlert }
const ink = { neutral: "text-foreground", success: "text-success", danger: "text-destructive" }
const face = { neutral: "border bg-card text-card-foreground shadow-1", success: "bg-success-soft", danger: "bg-destructive-soft" }

/** A strip inside the page, with text and buttons on one row. In narrow spaces the buttons move below. */
export function Banner({ title, children, tone = "neutral", media, meter, action, onClose }: BannerProps) {
  const words = useWords()
  const [open, setOpen] = useState(true)
  const Icon = icons[tone]
  const close = () => { setOpen(false); onClose?.() }
  return (
    <Reveal open={open}>
      <div role={tone === "danger" ? "alert" : "status"} className="@container">
        <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-field p-2 pl-4 @lg:flex-nowrap", face[tone])}>
          <span className="grid shrink-0 place-items-center transition delay-100 duration-420 ease-spring starting:scale-50 starting:-rotate-12 motion-reduce:transition-none">
            {media ?? (meter === undefined ? <Icon aria-hidden className={cn("size-5", ink[tone])} /> : <Meter value={meter} danger={tone === "danger"} />)}
          </span>
          <div className="min-w-0 flex-1 py-1.5 text-sm">
            <p className={cn("font-semibold text-pretty", ink[tone])}>{title}</p>
            {children && <div className={cn("text-pretty", tone === "neutral" ? "text-muted-foreground" : "text-foreground")}>{children}</div>}
          </div>
          {action && <div className="order-last flex w-full justify-end gap-2 @lg:order-none @lg:w-auto">{action}</div>}
          {onClose && <IconButton aria-label={words.close} onClick={close} className="cursor-pointer"><X aria-hidden /></IconButton>}
        </div>
      </div>
    </Reveal>
  )
}

function Meter({ value, danger }: { value: number; danger: boolean }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <span className="relative grid size-10 place-items-center text-xs font-semibold tabular-nums">
      <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 -rotate-90 fill-none stroke-3">
        <circle cx="20" cy="20" r="18" className="stroke-border" />
        <circle cx="20" cy="20" r="18" pathLength="100" strokeDasharray={`${percent} 100`} className={cn("transition-[stroke-dasharray] duration-700 ease-soft motion-reduce:transition-none", danger ? "stroke-destructive" : "stroke-signal")} />
      </svg>
      {percent}<span className="sr-only">%</span>
    </span>
  )
}
