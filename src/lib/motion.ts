import { useEffect, useRef, type RefObject } from "react"

/** Sinks fast when pressed and springs back lightly. Colours change faster so hover never lags. */
export const press =
  "[transition-property:scale,background-color,color,border-color,opacity] [transition-duration:340ms,150ms,150ms,150ms,200ms] [transition-timing-function:cubic-bezier(0.34,1.8,0.5,1),ease-out] active:scale-92 active:[transition-duration:90ms,150ms] motion-reduce:transition-none motion-reduce:active:scale-100"

/** Shakes sideways once when an error appears. An error that was there from the start doesn't shake. */
export function useShake(ref: RefObject<HTMLElement | null>, failed: boolean) {
  const before = useRef(failed)
  useEffect(() => {
    const fresh = failed && !before.current
    before.current = failed
    if (!fresh || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    ref.current?.animate({ translate: ["0", "-7px", "6px", "-4px", "2px", "0"] }, { duration: 380, easing: "ease-out" })
  }, [ref, failed])
}
