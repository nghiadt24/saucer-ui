import { FileText, X } from "lucide-react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type FileChipProps = {
  name: string
  /** Leave it out for a chip that is only shown. */
  onRemove?: () => void
  className?: string
}

export function FileChip({ name, onRemove, className }: FileChipProps) {
  const words = useWords()
  return (
    <span className={cn("inline-flex h-9 w-fit max-w-56 items-center gap-2 rounded-control bg-muted pl-3 text-sm text-foreground", onRemove ? "pr-1" : "pr-3", className)}>
      <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate" title={name}>{name}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={words.removeFile(name)}
          onClick={onRemove}
          className={cn(press, "group/remove grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}
        >
          <X aria-hidden className="size-4 transition-transform duration-300 ease-spring group-hover/remove:rotate-90 motion-reduce:transition-none" />
        </button>
      )}
    </span>
  )
}
