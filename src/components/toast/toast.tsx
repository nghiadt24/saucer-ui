import { Toast as Base } from "@base-ui/react/toast"
import type { ReactNode } from "react"
import { Button } from "@/components/button/button"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { useHold, useRunningToast, type LiveToast, type ToastMessage } from "./use-toast"

export { useToast, type ToastMessage } from "./use-toast"

export type ToastProps = {
  message: ToastMessage
  /** Seconds left and the total. Leave it out to show no countdown. */
  left?: number
  total?: number
  onAction?: () => void
  onClose?: () => void
}

export type ToasterProps = {
  children?: ReactNode
  /** Where toasts are placed. Left out, they follow the nearest themed area. */
  container?: HTMLElement | null
}

const tray = "rounded-field border shadow-2"
/** With nothing on the tray it is dropped, and the whole toast is one sheet. */
const hasTray = (m: ToastMessage) => m.tone === "error" || !!m.action
const fill = (m: ToastMessage) => (hasTray(m) ? "bg-muted" : "bg-card")
const cardHeight = "h-(--toast-frontmost-height,auto) group-data-expanded/toast:h-(--toast-height,auto)"

/** Place it once at the root of your app, then call `useToast()` anywhere inside. */
export function Toaster({ children, container }: ToasterProps) {
  const [found, findContainer] = useThemeContainer()
  return (
    // Each toast counts for itself so the seconds on the tray always match, so Base UI's own timer is off.
    <Base.Provider timeout={0} limit={3}>
      {children}
      <span hidden ref={findContainer} />
      <Base.Portal container={container ?? found}>
        <Stack />
      </Base.Portal>
    </Base.Provider>
  )
}

function Stack() {
  const words = useWords()
  const { toasts } = Base.useToastManager<{ message: ToastMessage }>()
  const { held, holdProps } = useHold(!toasts.length)
  return (
    <Base.Viewport aria-label={words.notifications} {...holdProps} className="fixed right-4 bottom-4 left-4 z-60 outline-none sm:left-auto sm:w-88">
      {toasts.map((toast) => <Card key={toast.id} toast={toast} held={held} />)}
    </Base.Viewport>
  )
}

function Card({ toast, held }: { toast: LiveToast; held: boolean }) {
  return (
    <Base.Root
      toast={toast}
      data-toast
      className={cn(
        "group/toast absolute inset-x-0 bottom-0 rounded-field border border-transparent p-1 text-card-foreground z-[calc(100-var(--toast-index))] origin-bottom outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
        // Older toasts shrink and peek out behind the new one. They spread out on hover or focus.
        "h-(--toast-frontmost-height,auto) data-expanded:h-(--toast-height,auto)",
        "[--away:0px] [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+var(--away)-var(--toast-index)*0.625rem))_scale(calc(1-var(--toast-index)*0.05))]",
        "data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+var(--away)-var(--toast-offset-y)-var(--toast-index)*0.5rem))]",
        "transition-[transform,opacity,height] duration-400 ease-pop motion-reduce:transition-none data-swiping:duration-0",
        "data-starting-style:opacity-0 data-starting-style:[--away:6rem] data-ending-style:ease-soft data-ending-style:opacity-0 data-ending-style:duration-200 data-ending-style:[--away:1.5rem] data-limited:opacity-0",
        // Fills the gap between two toasts, so moving across it doesn't count as leaving.
        "after:absolute after:inset-x-0 after:top-full after:h-2",
      )}
    >
      {/* The background is its own layer, so the height animates smoothly without upsetting the measurements of the content. */}
      <span aria-hidden data-slot="plate" className={cn(tray, fill(toast.data!.message), cardHeight, "absolute -inset-x-px -bottom-px transition-[height,background-color] duration-300 ease-soft motion-reduce:transition-none")} />
      <Base.Content className="relative transition-opacity duration-200 ease-soft data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none">
        <Running key={toast.updateKey} toast={toast} held={held} />
      </Base.Content>
    </Base.Root>
  )
}

function Running({ toast, held }: { toast: LiveToast; held: boolean }) {
  return <Body {...useRunningToast(toast, held)} live />
}

/** Only the drawing, in place. In an app, use `Toaster` and `useToast`. */
export function Toast(props: ToastProps) {
  return (
    <div className={cn(tray, fill(props.message), "w-full max-w-88 p-1 text-card-foreground")}>
      <Body {...props} />
    </div>
  )
}

function Body({ message, left, total, onAction, onClose, live }: ToastProps & { live?: boolean }) {
  const words = useWords()
  const error = message.tone === "error"
  const Title = live ? Base.Title : "p"
  const Detail = live ? Base.Description : "p"
  return (
    <div className="transition duration-320 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
      <div className={cn("flex gap-3 rounded-2xl bg-card p-3", hasTray(message) && "shadow-1")}>
        <Mark error={error} />
        <div className="flex min-h-8 min-w-0 flex-1 flex-col justify-center">
          <Title className="font-medium text-pretty">{message.title}</Title>
          {message.detail && <Detail className="text-sm text-pretty text-muted-foreground">{message.detail}</Detail>}
        </div>
      </div>
      {hasTray(message) && (
        <div className="flex items-center justify-end gap-2 pt-1">
          {!!total && <Countdown left={left ?? total} total={total} />}
          {error && <Button onClick={onClose}>{words.close}</Button>}
          {message.action && <Button tone={error ? "solid" : "plain"} onClick={onAction}>{message.action.label}</Button>}
        </div>
      )}
    </div>
  )
}

/** A ring that runs out. Screen readers skip it, because hearing every second is noise. */
function Countdown({ left, total }: { left: number; total: number }) {
  const words = useWords()
  return (
    <span aria-hidden className="mr-auto flex items-center gap-2 pl-5 text-sm text-muted-foreground tabular-nums">
      <svg viewBox="0 0 16 16" className="size-4 -rotate-90 fill-none stroke-3">
        <circle cx="8" cy="8" r="6" className="stroke-border" />
        <circle cx="8" cy="8" r="6" pathLength="100" strokeDasharray={`${(left / total) * 100} 100`} className="stroke-signal transition-[stroke-dasharray] duration-100 ease-linear motion-reduce:transition-none" />
      </svg>
      {words.secondsLeft(Math.ceil(left))}
    </span>
  )
}

/** A patch in the colour of the state pops out, then the mark inside draws itself. The marks differ in shape, so colour is not the only cue. */
function Mark({ error }: { error: boolean }) {
  return (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg transition duration-400 ease-spring starting:scale-40 starting:opacity-0 motion-reduce:transition-none", error ? "bg-destructive-soft text-destructive" : "bg-success-soft text-success")}>
      <svg aria-hidden viewBox="0 0 20 20" className="size-5 fill-none stroke-current stroke-2">
        <path
          d={error ? "M10 4.5v7M10 15.2v.1" : "M4.8 10.6l3.4 3.4 7-7.6"} pathLength="1" strokeDasharray="1" strokeLinecap="round" strokeLinejoin="round"
          className="transition-[stroke-dashoffset,opacity] delay-150 duration-350 ease-soft starting:opacity-0 starting:[stroke-dashoffset:1] motion-reduce:transition-none"
        />
      </svg>
    </span>
  )
}
