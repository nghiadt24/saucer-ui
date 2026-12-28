import { Toast as Base } from "@base-ui/react/toast"
import { useEffect, useRef, useState, type FocusEvent } from "react"

export type ToastMessage = {
  tone?: "done" | "error"
  title: string
  /** For errors, say why and how to fix it. */
  detail?: string
  /** Return another toast to change this one in place, or nothing to close it. Return a promise and the toast waits for it. */
  action?: { label: string; onClick: () => ToastMessage | void | Promise<ToastMessage | void> }
}

export type LiveToast = ReturnType<typeof Base.useToastManager<{ message: ToastMessage }>>["toasts"][number]

/** Errors don't close by themselves. With a button, it stays longer so there is time to press. */
const secondsFor = (m: ToastMessage) => (m.tone === "error" ? undefined : m.action ? 8 : 4)

const wrap = (message: ToastMessage) => ({
  title: message.title,
  type: message.tone ?? "done",
  priority: message.tone === "error" ? ("high" as const) : ("low" as const),
  data: { message },
})

/** Call it from any component inside `Toaster`. */
export function useToast() {
  const { add } = Base.useToastManager()
  return (message: ToastMessage) => add(wrap(message))
}

/** Stops counting on hover, on keyboard focus, or when the window is in the background. */
export function useHold(empty: boolean) {
  const [over, setOver] = useState(false)
  const [focused, setFocused] = useState(false)
  const [away, setAway] = useState(false)
  useEffect(() => {
    const leave = () => setAway(true)
    const back = () => setAway(false)
    addEventListener("blur", leave)
    addEventListener("focus", back)
    return () => {
      removeEventListener("blur", leave)
      removeEventListener("focus", back)
    }
  }, [])
  // If a toast closes right under the pointer, the browser never reports that the pointer left.
  if (empty && (over || focused)) {
    setOver(false)
    setFocused(false)
  }
  return {
    held: over || focused || away,
    holdProps: {
      onMouseEnter: () => setOver(true),
      onMouseLeave: () => setOver(false),
      onFocus: (event: FocusEvent) => setFocused(event.target.matches(":focus-visible")),
      onBlur: (event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      },
    },
  }
}

/** Counting down, pressing the button and closing, for one visible toast. */
export function useRunningToast(toast: LiveToast, held: boolean) {
  const { close, update } = Base.useToastManager()
  const { id, transitionStatus } = toast
  const message = toast.data!.message
  const total = secondsFor(message)
  const ending = transitionStatus === "ending"
  const [left, setLeft] = useState(total)
  const spent = useRef(0)
  const [waiting, setWaiting] = useState(false)

  useEffect(() => {
    if (!total || held || ending || waiting) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      spent.current += (now - last) / 1000
      last = now
      setLeft(Math.max(0, total - spent.current))
      if (spent.current >= total) close(id)
    }, 100)
    return () => clearInterval(timer)
  }, [total, held, ending, waiting, close, id])

  return {
    message,
    left,
    total,
    onClose: () => close(id),
    onAction: () => {
      if (waiting) return
      const settle = (next: ToastMessage | void) => {
        setWaiting(false)
        if (!next) return close(id)
        // The button is about to go, so focus moves to the toast and keyboard users don't lose their place.
        const now = document.activeElement
        if (now?.matches(":focus-visible")) now.closest<HTMLElement>("[data-toast]")?.focus()
        update(id, wrap(next))
      }
      const result = message.action?.onClick()
      if (!(result instanceof Promise)) return settle(result)
      setWaiting(true)
      result.then(settle, () => settle())
    },
  }
}
