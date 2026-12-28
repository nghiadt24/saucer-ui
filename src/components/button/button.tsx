import { LoaderCircle } from "lucide-react"
import type { ComponentProps } from "react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"

export type ButtonProps = ComponentProps<"button"> & {
  /** solid for the main action, danger for something destructive, plain for the rest. */
  tone?: "solid" | "plain" | "danger"
  /** Working: locks the button and keeps its width. */
  busy?: boolean
}

export function Button({ tone = "plain", busy, disabled, type = "button", className, children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(
        press,
        "relative inline-flex h-10 cursor-pointer items-center justify-center rounded-control border border-transparent px-4 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed",
        tone === "plain" && "border-border bg-card text-card-foreground shadow-1 hover:bg-accent hover:text-accent-foreground",
        tone === "solid" && "bg-primary text-primary-foreground hover:bg-primary-hover",
        tone === "danger" && "bg-destructive text-destructive-foreground hover:bg-destructive-hover",
        disabled && !busy && "pointer-events-none border-transparent bg-border text-muted-foreground shadow-none",
        className,
      )}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2 transition duration-300 ease-pop motion-reduce:transition-none", busy && "-translate-y-2 scale-75 opacity-0")}>{children}</span>
      <span aria-hidden className={cn("absolute grid place-items-center transition duration-300 ease-pop motion-reduce:transition-none", !busy && "translate-y-2 scale-50 opacity-0")}>
        <LoaderCircle className={cn("size-5", busy && "animate-spin motion-reduce:animate-none")} />
      </span>
    </button>
  )
}
