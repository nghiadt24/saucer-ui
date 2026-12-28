import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReactNode } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type PaginationProps = {
  /** Starts at 1. */
  page: number
  pages: number
  onPageChange: (page: number) => void
  disabled?: boolean
}

/** Seven slots at most. From eight pages up there are always seven, so the two arrows stay put. */
function slots(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", pages]
  if (page >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages]
  return [1, "gap", page - 1, page, page + 1, "gap", pages]
}

/** A small sheet slides to the current page. In narrow spaces only "2 of 9" is left. */
export function Pagination({ page, pages, onPageChange, disabled }: PaginationProps) {
  const words = useWords()
  const all = slots(page, pages)
  // At the end, lock it with aria only, so focus does not fall off the button.
  const step = (to: number, label: string, icon: ReactNode) => {
    const off = disabled || to < 1 || to > pages
    return <IconButton aria-label={label} aria-disabled={off || undefined} onClick={() => !off && onPageChange(to)} className={cn("cursor-pointer", off && "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-muted-foreground active:scale-100")}>{icon}</IconButton>
  }
  return (
    <nav aria-label={words.pages} className="@container w-full min-w-0 flex-1 text-sm">
      <div className="flex items-center justify-end gap-1">
      {step(page - 1, words.previousPage, <ChevronLeft aria-hidden />)}
      <span className="min-w-16 text-center text-muted-foreground tabular-nums @sm:hidden">{words.pageOf(page, pages)}</span>
      <ol className="relative hidden @sm:flex">
        <li aria-hidden style={{ translate: `${all.indexOf(page) * 100}% 0` }} className="absolute inset-y-0 left-0 w-9 p-0.5 transition-[translate] duration-350 ease-pop motion-reduce:transition-none">
          <span className="block size-full rounded-lg border bg-card shadow-1" />
        </li>
        {all.map((n, i) => (
          <li key={i} className="relative size-9">
            {n === "gap" ? <span aria-hidden className="grid size-full place-items-center text-muted-foreground">…</span> : (
              <button
                type="button"
                aria-label={words.page(n)}
                aria-current={n === page ? "page" : undefined}
                disabled={disabled}
                onClick={() => onPageChange(n)}
                className={cn(press, "grid size-full cursor-pointer place-items-center rounded-lg text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed aria-[current=page]:font-medium aria-[current=page]:text-foreground")}
              >
                {n}
              </button>
            )}
          </li>
        ))}
      </ol>
      {step(page + 1, words.nextPage, <ChevronRight aria-hidden />)}
      </div>
    </nav>
  )
}
