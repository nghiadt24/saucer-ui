import type { Tooltip as Base } from "@base-ui/react/tooltip"
import { useEffect, useRef } from "react"

/** Touch screens have no hover. Hold for half a second to show the tooltip, and letting go doesn't count as a press. */
export function useHold<T>(handle: Base.Handle<T>, id: string) {
  const timer = useRef<number>(undefined)
  const held = useRef(false)
  useEffect(() => () => clearTimeout(timer.current), [])

  const stop = () => {
    clearTimeout(timer.current)
    if (!held.current) return
    timer.current = window.setTimeout(() => {
      held.current = false
      handle.close()
    }, 1200)
  }

  return {
    onTouchStart: () => {
      clearTimeout(timer.current)
      held.current = false
      timer.current = window.setTimeout(() => {
        held.current = true
        handle.open(id)
      }, 500)
    },
    onTouchEnd: stop,
    onTouchCancel: stop,
    onTouchMove: stop,
    onContextMenu: (e: { preventDefault: () => void }) => {
      if (held.current) e.preventDefault()
    },
    onClickCapture: (e: { preventDefault: () => void; stopPropagation: () => void }) => {
      if (!held.current) return
      e.preventDefault()
      e.stopPropagation()
    },
  }
}
