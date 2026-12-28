import { Menu as Base } from "@base-ui/react/menu"
import { Check, Search, SlidersHorizontal, X } from "lucide-react"
import { useRef, type MouseEvent, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { press } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { usePresence } from "@/lib/use-presence"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type FilterGroup = {
  id: string
  name: string
  /** `id` must be unique across groups. */
  options: { id: string; name: string }[]
}

export type SearchFilterProps = {
  /** Name of the field for screen readers, such as "Search projects". */
  label: string
  placeholder?: string
  query: string
  onQueryChange: (query: string) => void
  filters: FilterGroup[]
  /** The `id`s that are on. Options in one group are combined with or, groups with and. */
  selected: string[]
  onSelectedChange: (selected: string[]) => void
  /** Number of results, shown while searching or filtering. */
  count?: number
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id])

/** Options that are on, in the order they were picked. */
function chosen(filters: FilterGroup[], selected: string[]) {
  const all = filters.flatMap((g) => g.options)
  return selected.flatMap((id) => all.find((o) => o.id === id) ?? [])
}

/** A search field and one Filter button. All options live in the menu, and active ones show as chips below. */
export function SearchFilter({ label, placeholder = label, query, onQueryChange, filters, selected, onSelectedChange, count }: SearchFilterProps) {
  const words = useWords()
  const [container, findContainer] = useThemeContainer()
  const root = useRef<HTMLDivElement>(null)
  const on = chosen(filters, selected)
  const remove = (id: string) => {
    onSelectedChange(selected.filter((i) => i !== id))
    root.current?.querySelector("input")?.focus()
  }
  return (
    <div ref={root} role="search" className="min-w-0">
      <div className="flex gap-2">
        <Box className="flex-1" filled={!!query} busy={!!query || on.length > 0} count={count} onClear={() => onQueryChange("")}>
          <input type="search" aria-label={label} placeholder={placeholder} value={query} onChange={(e) => onQueryChange(e.target.value)} className="w-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
        </Box>
        {filters.length > 0 && <Base.Root modal={false}>
          <Base.Trigger ref={findContainer} aria-label={words.filterLabel(on.length)} render={
            <Button className="group/filter px-3 data-popup-open:bg-accent [&_svg]:size-4.5">
              <SlidersHorizontal aria-hidden className="transition-transform duration-350 ease-spring group-data-popup-open/filter:rotate-90 motion-reduce:transition-none" />
              {words.filter}
            </Button>
          } />
          <Base.Portal container={container}>
            <Base.Positioner align="end" sideOffset={8} collisionPadding={8} className="z-50 outline-none">
              <Base.Popup className="w-64 max-w-(--available-width) origin-(--transform-origin) border text-sm text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:-translate-y-3 data-starting-style:scale-85 data-starting-style:opacity-0 motion-reduce:transition-none flex max-h-[min(28rem,var(--available-height))] flex-col rounded-field bg-muted p-1">
                <div className="min-h-0 overflow-y-auto overscroll-contain rounded-2xl bg-card p-1 shadow-1">
                  {filters.map((g) => (
                    <Base.Group key={g.id}>
                      <Base.GroupLabel className="px-3 pt-3 pb-1 text-muted-foreground first:pt-2">{g.name}</Base.GroupLabel>
                      {g.options.map((o) => (
                        <Base.CheckboxItem key={o.id} checked={selected.includes(o.id)} onCheckedChange={() => onSelectedChange(toggle(selected, o.id))} className="group/row flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 outline-none transition-colors duration-100 select-none motion-reduce:transition-none data-checked:font-medium data-checked:text-foreground data-highlighted:bg-accent pointer-coarse:min-h-11">
                          <span className="min-w-0 flex-1 truncate">{o.name}</span>
                          <Check aria-hidden className="size-4 scale-0 transition-transform duration-350 ease-spring group-data-checked/row:scale-100 motion-reduce:transition-none" />
                        </Base.CheckboxItem>
                      ))}
                    </Base.Group>
                  ))}
                </div>
                <div className="flex shrink-0 items-center justify-between gap-2 p-1 pt-2 pl-3 text-muted-foreground">
                  <span key={on.length} className="transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{on.length ? words.filtersOn(on.length) : words.filtersOff}</span>
                  <Base.Item nativeButton closeOnClick={false} disabled={!on.length} onClick={() => onSelectedChange([])} render={<Button disabled={!on.length}>{words.clearFilters}</Button>} />
                </div>
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.Root>}
      </div>
      <Reveal open={on.length > 0}>
        <div className="flex flex-wrap gap-y-1.5 pt-2"><Chips items={on} onRemove={remove} /></div>
      </Reveal>
    </div>
  )
}

type BoxProps = { children: ReactNode; filled: boolean; busy: boolean; count?: number; onClear: () => void; className?: string }

/** The sunken text field. A clear button pops in once there is text. Its space is reserved, so nothing shifts. */
function Box({ children, filled, busy, count, onClear, className }: BoxProps) {
  const words = useWords()
  const inner = useRef<HTMLDivElement>(null)
  const focus = () => inner.current?.querySelector("input")?.focus()
  const enter = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("input, button")) return
    event.preventDefault()
    focus()
  }
  return (
    <div
      onMouseDown={enter}
      className={cn("group/box flex min-h-10 min-w-0 cursor-text items-start rounded-control border bg-muted pr-1 pl-3 transition duration-200 ease-soft hover:border-input focus-within:border-ring focus-within:bg-card focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none", className)}
    >
      <Search aria-hidden className="mt-2.5 mr-2 size-4.5 shrink-0 text-muted-foreground transition duration-350 ease-spring group-focus-within/box:scale-115 group-focus-within/box:-rotate-12 group-focus-within/box:text-foreground motion-reduce:transition-none" />
      <div ref={inner} className="flex min-w-0 flex-1 items-center py-1 [&>input]:h-7.5">{children}</div>
      <span role="status" className="shrink-0 self-start pt-2 pl-2 text-sm leading-5.5 text-muted-foreground">
        {busy && count !== undefined && (
          <span key={count} className="inline-block tabular-nums transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{words.results(count)}</span>
        )}
      </span>
      <button
        type="button"
        aria-label={words.clearSearch}
        inert={!filled}
        onClick={() => { onClear(); focus() }}
        className={cn(press, "group/clear mt-0.75 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", !filled && "scale-50 opacity-0")}
      >
        <X aria-hidden className="size-4 transition-transform duration-300 ease-spring group-hover/clear:rotate-90 motion-reduce:transition-none" />
      </button>
    </div>
  )
}

/** Active filters. They open from zero width and fold back to it, so the other chips slide instead of jumping. */
function Chips({ items, onRemove }: { items: { id: string; name: string }[]; onRemove: (id: string) => void }) {
  const words = useWords()
  const { list, drop } = usePresence(items)
  return list.map(({ item, entering, leaving }) => (
    <span
      key={item.id}
      inert={leaving}
      onTransitionEnd={(e) => e.target === e.currentTarget && leaving && drop(item.id)}
      className={cn("grid min-w-0 grid-cols-[1fr] transition-[grid-template-columns,opacity,scale] duration-300 ease-soft motion-reduce:duration-1", entering && "starting:scale-60 starting:grid-cols-[0fr] starting:opacity-0", leaving && "scale-60 grid-cols-[0fr] opacity-0 duration-200")}
    >
      <span className="min-w-0 overflow-clip pr-1.5 [overflow-clip-margin:3px]">
        <button
          type="button"
          aria-label={words.removeFilter(item.name)}
          onClick={() => onRemove(item.id)}
          className={cn(press, "group/chip flex h-7.5 max-w-full cursor-pointer items-center gap-1.5 rounded-lg bg-accent pr-2 pl-2.5 text-sm font-medium text-foreground outline-none hover:bg-border focus-visible:ring-2 focus-visible:ring-ring")}
        >
          <span className="truncate">{item.name}</span>
          <X aria-hidden className="size-3.5 shrink-0 transition-transform duration-300 ease-spring group-hover/chip:rotate-90 motion-reduce:transition-none" />
        </button>
      </span>
    </span>
  ))
}
