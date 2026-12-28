import { Dialog as Base } from "@base-ui/react/dialog"
import { ChevronRight, LoaderCircle, Search, X } from "lucide-react"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { useCommand, useHotkey, type CommandMenuProps, type CommandState } from "./use-command"

export type { Command, CommandGroup, CommandMenuProps } from "./use-command"

/** A standalone input bar, with results in a second panel below that resizes. Picking a group turns it into a chip in the bar, building up a command. */
export function CommandMenu(props: CommandMenuProps) {
  return <Shell props={props} className="w-full max-w-xl text-card-foreground">{(close) => <Inside {...props} close={close} />}</Shell>
}

function Inside({ close, ...props }: CommandMenuProps & { close: () => void }) {
  const words = useWords()
  // At rest only the first group is laid out. The other groups fold into one row each to step into.
  const [first, ...rest] = props.groups.filter((g) => !g.remote)
  const groups = first ? [first, ...(rest.length ? [{ id: "browse", name: words.commandBrowse, items: rest.map((g) => ({ id: `group-${g.id}`, name: g.name, icon: g.icon, items: g.items })) }] : []), ...props.groups.filter((g) => g.remote)] : []
  const state = useCommand({ ...props, groups }, close)
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => { if (outer.current && inner.current) outer.current.style.height = `${inner.current.offsetHeight}px` }
    fit()
    const watch = new ResizeObserver(fit)
    if (inner.current) watch.observe(inner.current)
    return () => watch.disconnect()
  }, [])
  const broken = !!state.failed && state.failed === state.active?.row.item.id
  return (
    <>
      <div className="rounded-tray border bg-card shadow-2">
        <Field state={state} props={props} className="h-15" hint={words.commandInto} lead={state.path.length > 0 && (
          <span className="-ml-1 flex max-w-3/5 shrink-0 items-center gap-1.5 overflow-clip">
            <Search aria-hidden className="mr-1 size-5 shrink-0 text-muted-foreground" />
            {state.path.map((p, i) => (
              <button key={p.id} type="button" aria-label={`${words.commandBack}: ${p.name}`} onClick={() => state.back(state.path.length - i)} className="group/step flex h-9 min-w-0 cursor-pointer items-center gap-1.5 rounded-control bg-muted px-2.5 text-sm font-medium outline-none transition duration-350 ease-spring hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring starting:translate-y-5 starting:scale-75 starting:opacity-0 motion-reduce:transition-none pointer-coarse:h-10">
                <span className="truncate">{p.name}</span>
                <X aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-300 ease-spring group-hover/step:rotate-90 motion-reduce:transition-none" />
              </button>
            ))}
          </span>
        )} />
      </div>
      <div ref={outer} className="mt-2 overflow-clip rounded-tray border bg-card shadow-2 transition-[height] duration-300 ease-pop motion-reduce:transition-none">
        <div ref={inner}>
          <None state={state} loading={props.loading} />
          {props.loading && !state.sections.length && <p className="px-5 py-4 text-sm text-muted-foreground">{words.commandLooking}</p>}
          <Rows state={state} className={cn("max-h-88 p-1.5 max-sm:max-h-[min(22rem,48dvh)]", !state.sections.length && "hidden")} />
          {broken && <p className="px-5 pb-3 text-sm text-destructive">{words.failed}</p>}
        </div>
      </div>
      <Status state={state} />
    </>
  )
}

/** Opens with ⌘K, a button or from outside. Every opening starts over. */
function Shell({ props, className, children }: { props: CommandMenuProps; className: string; children: (close: () => void) => ReactNode }) {
  const { label, trigger, inline, onOpenChange } = props
  const [inner, setInner] = useState(false)
  const [container, findContainer] = useThemeContainer()
  const open = props.open ?? inner
  const setOpen = (next: boolean) => { setInner(next); onOpenChange?.(next); props.onQueryChange?.("") }
  useHotkey(() => setOpen(!open), inline)
  if (inline) return <div className={cn(className, "mx-auto")}>{children(() => {})}</div>
  return (
    <Base.Root open={open} onOpenChange={setOpen}>
      <span hidden ref={findContainer} />
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={container}>
        <Base.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-200 ease-soft data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Base.Viewport className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:pt-[14vh]">
          <Base.Popup aria-label={label} className={cn(className, "outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:-translate-y-2 data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-ending-style:ease-soft data-starting-style:-translate-y-6 data-starting-style:scale-94 data-starting-style:opacity-0 motion-reduce:transition-none")}>
            {children(() => setOpen(false))}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}

/** The typing row. The clear button keeps its space. `lead` replaces the magnifier while inside a group. */
function Field({ state, props, lead, hint, className }: { state: CommandState; props: CommandMenuProps; lead?: ReactNode; hint?: string; className?: string }) {
  const words = useWords()
  const { input, inputProps } = state
  return (
    <div className={cn("flex h-14 shrink-0 items-center gap-2 pr-2 pl-4", className)} onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus() } }}>
      {lead || <span aria-hidden className="mr-1 grid size-5 shrink-0 place-items-center text-muted-foreground *:[grid-area:1/1]">
        <Search className={cn("size-5 transition duration-300 ease-spring motion-reduce:transition-none", props.loading && "scale-0")} />
        <LoaderCircle className={cn("size-5 animate-spin transition duration-300 motion-reduce:animate-none", !props.loading && "scale-0 opacity-0")} />
      </span>}
      <input {...inputProps} aria-label={state.here?.name ?? props.label} placeholder={state.here ? hint ?? state.here.name : props.placeholder ?? words.commandHint} onChange={(e) => state.type(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground" />
      <IconButton aria-label={words.clearSearch} inert={!state.query} onClick={() => { state.type(""); input.current?.focus() }} className={cn("cursor-pointer transition-[scale,opacity]", !state.query && "scale-50 opacity-0")}><X aria-hidden /></IconButton>
    </div>
  )
}

function Key({ children }: { children: ReactNode }) {
  return <kbd className="shrink-0 rounded-lg bg-muted px-1.5 py-0.5 font-sans text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 group-aria-selected/row:bg-card pointer-coarse:hidden">{children}</kbd>
}

/** The command list. A background patch slides to the selected row. */
function Rows({ state, className }: { state: CommandState; className?: string }) {
  const words = useWords()
  const { list } = state
  const mark = useRef<HTMLSpanElement>(null)
  const depth = state.path.length
  const [{ from, deeper }, setMove] = useState({ from: depth, deeper: true })
  if (depth !== from) setMove({ from: depth, deeper: depth > from })
  // When the list changes the patch jumps straight there. Within the same list it slides.
  const scene = `${depth}/${state.query}`
  const shown = useRef("")
  useLayoutEffect(() => {
    const box = list.current
    const place = () => {
      const row = box?.querySelector<HTMLElement>("[aria-selected=true]")
      if (!mark.current) return
      const jump = shown.current !== scene
      shown.current = scene
      mark.current.style.transitionDuration = jump ? "0ms" : ""
      mark.current.style.opacity = row ? "1" : "0"
      // While the list is sliding in it becomes the rows' origin, so add up to the scroll frame.
      let top = 0
      for (let n: Element | null | undefined = row; n instanceof HTMLElement && n !== box; n = n.offsetParent) top += n.offsetTop
      if (row) { mark.current.style.translate = `0 ${top}px`; mark.current.style.height = `${row.offsetHeight}px` }
    }
    place()
    const watch = new ResizeObserver(place)
    if (box) watch.observe(box)
    return () => watch.disconnect()
  }, [scene, state.active?.key, state.count, list])

  return (
    <div ref={list} id={state.listId} role="listbox" aria-label={state.here?.name ?? words.commandHint} className={cn("relative isolate overflow-y-auto overscroll-contain p-1 scroll-py-1", className)}>
      <span ref={mark} aria-hidden className="absolute top-0 right-1 left-1 -z-1 rounded-control bg-accent transition-[translate,height] duration-150 ease-soft motion-reduce:transition-none" />
      <div key={state.path.map((p) => p.id).join("/")} role="presentation" className={cn("transition duration-300 ease-pop starting:opacity-0 motion-reduce:transition-none", deeper ? "starting:translate-x-8" : "starting:-translate-x-8")}>
        {state.sections.map((s) => (
          <div key={s.id} role="group" aria-label={s.name} inert={s.stale} className={cn("transition-opacity duration-200 motion-reduce:transition-none", s.stale && "opacity-40")}>
            {s.name && <p aria-hidden className="px-3 pt-3 pb-1 text-sm text-muted-foreground">{s.name}</p>}
            {s.rows.map((row) => {
              const key = `${s.id}/${row.item.id}`
              const { item, from } = row
              return (
                <div key={key} {...state.rowProps(key, row)} className={cn("group/row flex min-h-10 cursor-pointer items-center gap-2 rounded-control pr-3 pl-1.5 text-sm select-none pointer-coarse:min-h-12", item.danger && "text-destructive")}>
                  {item.icon && <span aria-hidden className={cn("grid size-8 shrink-0 place-items-center overflow-clip rounded-lg transition-[scale,color] duration-300 ease-spring group-aria-selected/row:scale-112 motion-reduce:transition-none [&_img]:size-8 [&_img]:object-cover [&_svg]:size-4.5", !item.danger && "text-muted-foreground group-aria-selected/row:text-foreground")}>{item.icon}</span>}
                  <span className="min-w-0 flex-1 py-1">
                    <span className="flex min-w-0 gap-2">
                      <span className="max-w-full shrink-0 truncate font-medium">{item.name}</span>
                      {/* A row found inside a group shows the group name. Otherwise the description only shows on the selected row. */}
                      {from ? <span className="min-w-0 truncate text-muted-foreground">{from}</span>
                        : item.note && <span className="min-w-0 -translate-x-2 truncate text-muted-foreground opacity-0 transition duration-200 ease-pop group-aria-selected/row:translate-x-0 group-aria-selected/row:opacity-100 motion-reduce:transition-none pointer-coarse:hidden">{item.note}</span>}
                    </span>
                    {item.note && <span className="hidden truncate text-muted-foreground pointer-coarse:block">{item.note}</span>}
                  </span>
                  {state.busy === item.id ? <LoaderCircle aria-hidden className="size-4.5 animate-spin text-muted-foreground" />
                    : item.items ? <ChevronRight aria-hidden className="size-4.5 text-muted-foreground transition-transform duration-300 ease-spring group-aria-selected/row:translate-x-0.5 motion-reduce:transition-none" />
                      : item.shortcut && <Key>{item.shortcut}</Key>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

function None({ state, loading }: { state: CommandState; loading?: boolean }) {
  const words = useWords()
  if (state.count || loading || !state.query) return null
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
      <div className="max-w-full">
        <p className="font-medium wrap-break-word">{words.commandNone(state.query)}</p>
        <p className="text-sm text-muted-foreground">{words.commandNoneNote}</p>
      </div>
      <Button onClick={() => { state.type(""); state.input.current?.focus() }}>{words.clearSearch}</Button>
    </div>
  )
}

/** The number of results and errors, for screen readers. */
function Status({ state }: { state: CommandState }) {
  const words = useWords()
  return <span role="status" className="sr-only">{state.failed ? words.failed : state.query ? words.commandFound(state.count) : ""}</span>
}
