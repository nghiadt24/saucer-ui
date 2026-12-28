import { useLayoutEffect, useState, type RefObject } from "react"

/** Whether the frame is wide enough, measured on the frame and not the window. Use it when the two sizes need two different trees, which plain CSS cannot do. */
export function useWide(ref: RefObject<HTMLElement | null>, least: number) {
  const [wide, setWide] = useState(false)
  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const look = () => setWide(box.clientWidth >= least)
    look()
    const watch = new ResizeObserver(look)
    watch.observe(box)
    return () => watch.disconnect()
  }, [ref, least])
  return wide
}
