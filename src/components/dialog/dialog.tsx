import { Dialog as Base } from "@base-ui/react/dialog"
import { CircleAlert } from "lucide-react"
import { useRef, useState, type FormEvent, type ReactElement, type ReactNode, type RefObject } from "react"
import { Button } from "@/components/button/button"
import { Reveal } from "@/lib/reveal"
import { useThemeContainer } from "@/lib/use-theme-container"
import { useWords } from "@/lib/words"

export type DialogProps = {
  title: string
  /** Say clearly what will happen. */
  description?: string
  children?: ReactNode
  /** Extra information, one short line. */
  note?: string
  confirmLabel: string
  cancelLabel?: string
  /** Return a promise and the button shows progress, and the dialog closes when it is done. If it rejects, the dialog stays and shows the error. */
  onConfirm?: () => void | Promise<unknown>
  errorMessage?: string
  confirmDisabled?: boolean
  /** danger: hard to undo. Focus starts on the way out, and a press outside does not close it. */
  tone?: "default" | "danger"
  trigger?: ReactElement
  /** On close, focus returns to the button that opened it. If that button may be gone, pass this so focus is not lost. */
  returnFocus?: RefObject<HTMLElement | null>
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Dialog(props: DialogProps) {
  const words = useWords()
  const { title, description, children, note, confirmLabel, cancelLabel = words.cancel, onConfirm, errorMessage = words.failed, confirmDisabled, tone = "default", trigger, returnFocus } = props
  const [inner, setInner] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const open = props.open ?? inner
  const opener = useRef<Element>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const [container, findContainer] = useThemeContainer()

  const setOpen = (next: boolean) => {
    if (busy) return
    setFailed(false)
    setInner(next)
    props.onOpenChange?.(next)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    // The dialog may sit inside another form, and React bubbles the event up to it.
    event.stopPropagation()
    if (busy || confirmDisabled) return
    setFailed(false)
    try {
      const result = onConfirm?.()
      if (result) {
        setBusy(true)
        await result
      }
      setInner(false)
      props.onOpenChange?.(false)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Base.Root open={open} onOpenChange={setOpen} disablePointerDismissal={tone === "danger"}>
      <span hidden ref={findContainer} />
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={container}>
        <Base.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-300 ease-soft motion-reduce:transition-none data-ending-style:duration-180 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Base.Viewport className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-6">
          <Base.Popup
            role={tone === "danger" ? "alertdialog" : "dialog"}
            finalFocus={returnFocus && (() => opener.current?.isConnected || returnFocus.current)}
            initialFocus={(how) => {
              opener.current = document.activeElement
              if (how === "touch") return true
              return bodyRef.current?.querySelector<HTMLElement>("input:not([aria-hidden=true]), textarea, select, [role=combobox], :is([role=checkbox], [role=switch], [role=radio][tabindex='0']):not([data-disabled])") ?? (tone === "danger" ? cancelRef.current : confirmRef.current)
            }}
            className="flex max-h-full w-full max-w-md flex-col rounded-tray border bg-muted p-1 text-base text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-380 ease-pop data-ending-style:scale-94 data-ending-style:opacity-0 data-ending-style:duration-180 data-ending-style:ease-soft data-starting-style:translate-y-8 data-starting-style:scale-88 data-starting-style:opacity-0 max-sm:data-ending-style:translate-y-8 max-sm:data-starting-style:translate-y-32 motion-reduce:transition-none"
          >
            <form onSubmit={submit} className="flex min-h-0 flex-col">
              <div className="flex min-h-0 flex-col rounded-field bg-card shadow-1">
                <Base.Title className="transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none delay-60 px-5 pt-5 text-lg font-semibold text-balance">{title}</Base.Title>
                {/* Only this part scrolls. The title and buttons stay put. */}
                <div className="transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none delay-100 flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">
                  {description && <Base.Description className="text-pretty text-muted-foreground">{description}</Base.Description>}
                  {children && (
                    <div ref={bodyRef} className="first:pt-2">
                      {children}
                    </div>
                  )}
                  <Reveal open={failed} className="-mt-4">
                    <p role="alert" className="flex items-center gap-2 pt-4 text-sm text-destructive">
                      <CircleAlert aria-hidden className="size-4 shrink-0" />
                      {errorMessage}
                    </p>
                  </Reveal>
                </div>
              </div>
              <div className="transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none delay-140 flex shrink-0 flex-wrap items-center justify-end gap-2 p-2">
                {note && <p className="mr-auto pl-3 text-sm text-muted-foreground">{note}</p>}
                <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
                  <Button ref={cancelRef} disabled={busy} onClick={() => setOpen(false)}>{cancelLabel}</Button>
                  <Button ref={confirmRef} type="submit" tone={tone === "danger" ? "danger" : "solid"} busy={busy} disabled={confirmDisabled}>{confirmLabel}</Button>
                </div>
              </div>
            </form>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
