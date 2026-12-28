import { Tooltip as Base } from "@base-ui/react/tooltip"
import { createContext, use, useEffect, useId, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from "react"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useHold } from "./use-hold"

type Side = "top" | "bottom" | "left" | "right"
type Note = { name?: string; shortcut?: string }

export type TooltipProps = {
  /** One icon button. The tooltip takes its text from the button's `aria-label`. */
  children: ReactElement<{ "aria-label"?: string; disabled?: boolean }>
  /** Only when the visible text has to differ from `aria-label`. */
  name?: string
  /** Keyboard shortcut, such as "⌘B". */
  shortcut?: string
  /** Which way a single button opens. In a group, set it on `TooltipGroup`. */
  side?: Side
  /** Mute for now, for example when the name is already shown next to the icon. */
  off?: boolean
}

export type TooltipGroupProps = {
  children: ReactNode
  /** A horizontal bar opens upward, a vertical bar on the left opens to the right. */
  side?: Side
}

const DELAY = 400

// New text enters from the side of the button just pointed at, and the old text leaves the other way.
const slide = [
  "[&>[data-current]]:transition [&>[data-current]]:duration-300 [&>[data-current]]:ease-pop [&>[data-previous]]:transition [&>[data-previous]]:duration-150 [&>[data-previous]]:ease-soft [&>[data-previous][data-ending-style]]:opacity-0 [&>[data-current][data-starting-style]]:opacity-0 motion-reduce:[&>*]:transition-none",
  "data-[activation-direction~=right]:[&>[data-current][data-starting-style]]:translate-x-1/2 data-[activation-direction~=right]:[&>[data-previous][data-ending-style]]:-translate-x-1/2",
  "data-[activation-direction~=left]:[&>[data-current][data-starting-style]]:-translate-x-1/2 data-[activation-direction~=left]:[&>[data-previous][data-ending-style]]:translate-x-1/2",
  "data-[activation-direction~=down]:[&>[data-current][data-starting-style]]:translate-y-1/2 data-[activation-direction~=down]:[&>[data-previous][data-ending-style]]:-translate-y-1/2",
  "data-[activation-direction~=up]:[&>[data-current][data-starting-style]]:-translate-y-1/2 data-[activation-direction~=up]:[&>[data-previous][data-ending-style]]:translate-y-1/2",
].join(" ")

type Group = { handle: Base.Handle<Note>; onPress: (e: PointerEvent) => void; onLock: (id: string) => void }
const Shared = createContext<Group | null>(null)

export function Tooltip(props: TooltipProps) {
  const shared = use(Shared)
  // A button on its own gets its own tooltip.
  return shared ? <Trigger {...props} {...shared} /> : <TooltipGroup side={props.side}><Tooltip {...props} /></TooltipGroup>
}

function Trigger({ children, name = children.props["aria-label"], shortcut, off, handle, onPress, onLock }: TooltipProps & Group) {
  const id = useId()
  const locked = children.props.disabled
  useEffect(() => {
    if (locked) onLock(id)
  }, [locked, onLock, id])
  return <Base.Trigger id={id} handle={handle} disabled={off} payload={{ name, shortcut }} delay={DELAY} onPointerDown={onPress} {...useHold(handle, id)} render={children} />
}

/** Wraps a bar of buttons. The whole bar shares one tooltip, which slides to the button being pointed at. */
export function TooltipGroup({ children, side = "top" }: TooltipGroupProps) {
  const [handle] = useState(() => Base.createHandle<Note>())
  const [container, findContainer] = useThemeContainer()
  const [open, setOpen] = useState(false)
  // Only slide once it has settled on a button. When it has just opened, place it directly.
  const [placed, setPlaced] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setPlaced(open), open ? 60 : 0)
    return () => clearTimeout(timer)
  }, [open])

  // Right after a press, another button may appear under the pointer. Stay quiet until the pointer moves.
  const quiet = useRef(false)
  const shownBy = useRef<string>(undefined)
  const [group] = useState<Group>(() => ({
    handle,
    onPress: ({ clientX, clientY }) => {
      quiet.current = true
      const wake = (e: globalThis.PointerEvent) => {
        if (e.clientX === clientX && e.clientY === clientY) return
        quiet.current = false
        window.removeEventListener("pointermove", wake, true)
      }
      window.addEventListener("pointermove", wake, true)
    },
    // A button disabled while its tooltip shows no longer reports the pointer leaving, so close it by hand.
    onLock: (id) => {
      if (shownBy.current === id) handle.close()
    },
  }))
  const change = (next: boolean, { reason, cancel, trigger }: Base.Root.ChangeEventDetails) => {
    if (next && (trigger?.matches(":disabled") || (quiet.current && reason === "trigger-hover"))) return cancel()
    shownBy.current = next ? trigger?.id : undefined
    setOpen(next)
  }

  return (
    <Base.Provider delay={DELAY}>
      <Shared value={group}>{children}</Shared>
      <span hidden ref={findContainer} />
      <Base.Root handle={handle} onOpenChange={change}>
        {({ payload }) => (
          <Base.Portal container={container}>
            <Base.Positioner side={side} sideOffset={6} collisionPadding={8} className={cn("z-60 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)", placed && "transition-[top,left,right,bottom,transform] duration-300 ease-pop data-instant:transition-none motion-reduce:transition-none")}>
              <Base.Popup className="h-(--popup-height,auto) w-(--popup-width,auto) max-w-64 origin-(--transform-origin) rounded-control border bg-card text-sm text-card-foreground shadow-2 transition-[width,height,opacity,scale] duration-300 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-75 data-starting-style:opacity-0 motion-reduce:transition-none">
                <Base.Viewport className={cn("relative size-full overflow-clip", slide)}>
                  <span className="flex w-max max-w-64 items-center gap-2 px-3 py-1.5">
                    <span className="text-pretty">{payload?.name}</span>
                    {payload?.shortcut && <kbd className="-mr-1.5 rounded-lg bg-muted px-1.5 font-sans whitespace-nowrap text-muted-foreground">{payload.shortcut}</kbd>}
                  </span>
                </Base.Viewport>
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        )}
      </Base.Root>
    </Base.Provider>
  )
}
