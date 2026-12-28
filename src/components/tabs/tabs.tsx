import { Tabs as Base } from "@base-ui/react/tabs"
import type { ReactNode } from "react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useRow, useTabs } from "./use-tabs"

export type TabItem = {
  id: string
  name: string
  /** Number of items inside. Leave it out to show none. */
  count?: number
  disabled?: boolean
  content: ReactNode
}

export type TabsProps = {
  /** Name of the tab row, for screen readers. */
  label: string
  items: TabItem[]
  /** track: a sliding track, for a few items. line: an underline, for the top of a page. sheet: joined to the sheet of content. */
  variant?: "track" | "line" | "sheet"
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  className?: string
}

/** The inward corner that joins a tab to the sheet below. Only for sheet. */
const foot = "before:absolute before:right-full before:bottom-0 before:size-2 before:bg-radial-[circle_at_0_0] before:from-transparent before:from-70% before:to-card before:to-72% after:absolute after:bottom-0 after:left-full after:size-2 after:bg-radial-[circle_at_100%_0] after:from-transparent after:from-70% after:to-card after:to-72%"

const looks = {
  track: {
    root: "",
    bar: "flex w-fit max-w-full rounded-control border bg-muted p-0.75",
    row: "rounded-lg",
    list: "",
    tab: "rounded-lg",
    text: "h-8 px-3 pointer-coarse:h-10",
    mark: "inset-y-0 rounded-lg border bg-card shadow-1",
    page: "",
    panel: "pt-4",
  },
  line: {
    root: "",
    bar: "border-b",
    row: "-mb-px",
    list: "",
    tab: "rounded-lg pb-1.5",
    text: "h-9 rounded-lg px-3 group-not-data-active/tab:group-not-data-disabled/tab:group-hover/tab:bg-accent pointer-coarse:h-10",
    mark: "bottom-0 z-1 h-0.5 rounded-sm bg-foreground",
    page: "",
    panel: "pt-4",
  },
  sheet: {
    root: "rounded-field border bg-muted p-1",
    bar: "",
    row: "px-2 pt-1",
    list: "px-2",
    tab: "rounded-xl",
    text: "h-10 px-4",
    mark: cn("inset-y-0 rounded-t-xl bg-card", foot),
    page: "rounded-2xl bg-card shadow-1",
    panel: "rounded-2xl p-5",
  },
}

export function Tabs(props: TabsProps) {
  const { label, items, variant = "track", className } = props
  const { current, change, paneRef } = useTabs(props)
  const { rowRef, more } = useRow(items, current)
  const look = looks[variant]
  const open = items.find((i) => i.id === current)

  return (
    <Base.Root value={current} onValueChange={change} data-variant={variant} className={cn("min-w-0", look.root, className)}>
      <div className={look.bar}>
        <div ref={rowRef} className={cn("min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:none]", more.start && "mask-l-from-85%", more.end && "mask-r-from-85%", look.row)}>
          <Base.List aria-label={label} activateOnFocus className={cn("relative flex w-max", look.list)}>
            {/* The leading edge moves fast and the trailing edge catches up, so the marker stretches and then shrinks. */}
            <Base.Indicator
              className={cn(
                "absolute left-(--active-tab-left) right-(--active-tab-right) [transition-property:left,right] ease-pop data-[activation-direction=left]:[transition-duration:240ms,440ms] data-[activation-direction=right]:[transition-duration:440ms,240ms] motion-reduce:transition-none",
                look.mark,
              )}
            />
            {items.map((i) => (
              <Base.Tab
                key={i.id}
                value={i.id}
                disabled={i.disabled}
                className={cn(
                  "group/tab relative shrink-0 cursor-pointer text-sm font-medium whitespace-nowrap text-muted-foreground outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
                  look.tab,
                )}
              >
                <span className={cn(press, "flex items-center gap-2 group-not-data-active/tab:group-not-data-disabled/tab:group-hover/tab:text-foreground group-data-disabled/tab:active:scale-100", look.text)}>
                  {i.name}
                  {i.count !== undefined && <span className="font-normal tabular-nums">{i.count}</span>}
                </span>
              </Base.Tab>
            ))}
          </Base.List>
        </div>
      </div>
      <div className={look.page}>
        <div ref={paneRef} className="overflow-clip [overflow-clip-margin:6px]">
          {/* Content enters from the side of the item that was pressed. */}
          {open && (
            <Base.Panel
              key={open.id}
              value={open.id}
              className={cn(
                "rounded-lg outline-none transition duration-350 ease-pop starting:opacity-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[activation-direction=left]:starting:-translate-x-8 data-[activation-direction=right]:starting:translate-x-8 motion-reduce:transition-none",
                look.panel,
              )}
            >
              {open.content}
            </Base.Panel>
          )}
        </div>
      </div>
    </Base.Root>
  )
}
