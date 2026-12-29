import { Accordion as Base } from "@base-ui/react/accordion"
import { Plus } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type AccordionItem = {
  id: string
  title: string
  /** A short fact at the end of the row, such as a price. It stays visible while the row is closed. */
  note?: string
  content: ReactNode
  disabled?: boolean
}

export type AccordionProps = {
  /** Name of the group, for screen readers. */
  label: string
  items: AccordionItem[]
  /** With `open` you keep the ids of the open rows. Without it the component keeps its own. */
  open?: string[]
  defaultOpen?: string[]
  onOpenChange?: (ids: string[]) => void
  /** Lets several rows stay open at once. */
  multiple?: boolean
  className?: string
}

/** Closed rows touch and read as one block. The open one pulls free of its neighbours. */
export function Accordion({ label, items, open, defaultOpen, onOpenChange, multiple, className }: AccordionProps) {
  return (
    <Base.Root
      role="group"
      aria-label={label}
      value={open}
      defaultValue={defaultOpen}
      onValueChange={onOpenChange && ((ids) => onOpenChange(ids as string[]))}
      multiple={multiple}
      // Closed answers stay in the page, so the browser's own search finds them and opens the row.
      hiddenUntilFound
      className={cn("flex min-w-0 flex-col text-sm text-card-foreground", className)}
    >
      {items.map((item) => (
        <Base.Item
          key={item.id}
          value={item.id}
          disabled={item.disabled}
          className={cn(
            "-mt-px border bg-card shadow-1 transition-[margin,border-radius,box-shadow] duration-350 ease-pop motion-reduce:transition-none",
            "first:mt-0 first:rounded-t-field last:rounded-b-field",
            // The open row stands alone, and the corners that face it round off too.
            "data-open:rounded-field data-open:shadow-2 not-first:data-open:mt-2",
            "[[data-open]+&]:mt-2 [[data-open]+&]:rounded-t-field has-[+[data-open]]:rounded-b-field",
          )}
        >
          <Base.Header>
            <Base.Trigger className="group/row flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[inherit] px-5 py-3 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:text-muted-foreground">
              <span className="min-w-0 flex-1 text-pretty wrap-anywhere">{item.title}</span>
              {item.note && <span className="max-w-1/2 shrink-0 truncate font-normal text-muted-foreground tabular-nums">{item.note}</span>}
              <span className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors duration-150 motion-reduce:transition-none group-not-data-disabled/row:group-hover/row:bg-accent group-not-data-disabled/row:group-hover/row:text-foreground group-data-disabled/row:opacity-50">
                <Plus aria-hidden className="size-4 transition-transform duration-350 ease-spring group-data-panel-open/row:rotate-135 motion-reduce:transition-none" />
              </span>
            </Base.Trigger>
          </Base.Header>
          <Base.Panel className="h-(--accordion-panel-height) overflow-clip transition-[height,opacity] duration-350 ease-pop data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
            <div className="max-w-prose px-5 pb-5 text-pretty text-muted-foreground">{item.content}</div>
          </Base.Panel>
        </Base.Item>
      ))}
    </Base.Root>
  )
}
