import { Menu as Base } from "@base-ui/react/menu"
import { Ellipsis } from "lucide-react"
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type MenuAction = {
  id: string
  name: string
  icon: ReactNode
  onSelect: () => void
  /** For actions that lose data. The text is red and the menu asks again before calling `onSelect`. */
  danger?: boolean
  /** One sentence on what will be lost, shown under the question. Only used with `danger`. */
  warning?: string
  disabled?: boolean
}

export type ActionMenuProps = {
  /** Name of the thing being changed, such as a project name. The question uses it. */
  label: string
  actions: MenuAction[]
  /** Your own button that opens the menu. Leave it out for the three dot button. */
  trigger?: ReactElement
}

export function ActionMenu({ label, actions, trigger }: ActionMenuProps) {
  const words = useWords()
  const [asking, setAsking] = useState<MenuAction>()
  const [container, findContainer] = useThemeContainer()
  return (
    <Base.Root modal={false} onOpenChangeComplete={(open) => !open && setAsking(undefined)}>
      <Base.Trigger
        ref={findContainer}
        render={trigger ??
          <IconButton aria-label={words.actionsFor(label)} className="group cursor-pointer data-popup-open:bg-accent data-popup-open:text-foreground">
            <Ellipsis aria-hidden className="transition-transform duration-350 ease-spring group-data-popup-open:rotate-90 motion-reduce:transition-none" />
          </IconButton>
        }
      />
      <Base.Portal container={container}>
        <Base.Positioner align="end" sideOffset={6} collisionPadding={8} className="z-50 outline-none">
          <Base.Popup
            className={cn(
              "w-64 max-w-(--available-width) origin-(--transform-origin) rounded-field border text-sm text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-80 data-starting-style:opacity-0 data-[side=bottom]:data-starting-style:-translate-y-3 data-[side=top]:data-starting-style:translate-y-3 motion-reduce:transition-none",
              // The tray is only there when it has buttons to hold.
              asking ? "bg-muted" : "bg-card",
            )}
          >
            <Faces label={label} actions={actions} asking={asking} ask={setAsking} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

const face = "p-1 transition duration-350 ease-pop starting:opacity-0 motion-reduce:transition-none"

function Faces({ label, actions, asking, ask }: ActionMenuProps & { asking?: MenuAction; ask: (action?: MenuAction) => void }) {
  const words = useWords()
  const id = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLElement>(null)
  const rows = useRef(new Map<string, HTMLElement>())
  const turned = useRef<{ height: number; from?: string }>(undefined)

  const turn = (next?: MenuAction) => {
    turned.current = { height: boxRef.current?.offsetHeight ?? 0, from: asking?.id }
    ask(next)
  }

  // The menu turns over: the frame follows the new height. Focus starts on the way back, and going back returns to the row that was pressed.
  useLayoutEffect(() => {
    const box = boxRef.current
    const last = turned.current
    turned.current = undefined
    if (!box || !last) return
    const height = box.offsetHeight
    if (height !== last.height && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      box.animate({ height: [`${last.height}px`, `${height}px`] }, { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    }
    // Wait a beat. Base UI has to index the new items before it can highlight the focused one.
    const frame = requestAnimationFrame(() => {
      if (asking) cancelRef.current?.focus()
      else if (last.from) rows.current.get(last.from)?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [asking])

  // The two buttons sit side by side, so the left and right keys have to work too.
  const sideways = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")]
    items.find((el) => el !== document.activeElement)?.focus()
  }

  return (
    <div ref={boxRef} className="overflow-clip rounded-field">
      {asking ? (
        <div key="ask" className={cn(face, "starting:translate-x-8")}>
          <div id={id} className="rounded-2xl bg-card px-4 py-3 shadow-1">
            <p className="text-base font-semibold text-balance wrap-break-word">{asking.name} {label}?</p>
            {asking.warning && <p className="pt-1 text-pretty text-muted-foreground">{asking.warning}</p>}
          </div>
          <div onKeyDown={sideways} className="flex justify-end gap-2 p-1 pt-2">
            <Base.Item ref={cancelRef} nativeButton closeOnClick={false} aria-describedby={id} onClick={() => turn()} render={<Button>{words.cancel}</Button>} />
            <Base.Item nativeButton aria-describedby={id} onClick={asking.onSelect} render={<Button tone="danger">{asking.name}</Button>} />
          </div>
        </div>
      ) : (
        <div key="list" className={cn(face, "starting:-translate-x-8")}>
          {actions.map((a, i) => (
            <Base.Item
              key={a.id}
              ref={(el) => {
                if (el) rows.current.set(a.id, el)
                else rows.current.delete(a.id)
              }}
              disabled={a.disabled}
              closeOnClick={!a.danger}
              onClick={a.danger ? () => turn(a) : a.onSelect}
              style={{ "--late": `${40 + Math.min(i, 8) * 28}ms` } as CSSProperties}
              className={cn(
                "group/item flex min-h-10 cursor-pointer items-center gap-3 rounded-control px-3 outline-none [transition-property:background-color,color,opacity,translate] [transition-duration:100ms,100ms,260ms,320ms] [transition-delay:0ms,0ms,var(--late),var(--late)] ease-soft starting:translate-y-2 starting:opacity-0 select-none motion-reduce:transition-none data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-disabled:opacity-60 pointer-coarse:min-h-11",
                a.danger ? "text-destructive data-highlighted:bg-destructive-soft" : "data-highlighted:bg-accent data-highlighted:not-data-disabled:text-foreground",
              )}
            >
              <span aria-hidden className="transition-transform duration-300 ease-spring group-data-highlighted/item:scale-115 motion-reduce:transition-none [&_svg]:size-4.5">{a.icon}</span>
              <span className="truncate">{a.name}</span>
            </Base.Item>
          ))}
        </div>
      )}
    </div>
  )
}
