import type { ComponentProps } from "react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Required: an icon can't explain itself. */
  "aria-label": string
  /** solid for the main action, at most one per block. */
  tone?: "quiet" | "solid"
}

export function IconButton({ className, tone = "quiet", type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        press,
        "grid size-10 shrink-0 place-items-center rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed [&_svg]:size-5",
        tone === "quiet" && "text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
        tone === "solid" && "bg-primary text-primary-foreground hover:bg-primary-hover disabled:bg-border disabled:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}
