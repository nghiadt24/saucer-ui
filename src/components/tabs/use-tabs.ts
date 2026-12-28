import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { TabsProps } from "./tabs"

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** The chosen item, and a content frame whose height follows when it changes. */
export function useTabs({ items, value, defaultValue, onValueChange }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items.find((i) => !i.disabled)?.id)
  const current = value ?? inner
  const paneRef = useRef<HTMLDivElement>(null)
  const before = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    const pane = paneRef.current
    const from = before.current
    before.current = undefined
    if (!pane || from === undefined || calm()) return
    const to = pane.offsetHeight
    if (from !== to) pane.animate({ height: [`${from}px`, `${to}px`] }, { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
  }, [current])

  const change = (next: string) => {
    before.current = paneRef.current?.offsetHeight
    setInner(next)
    onValueChange?.(next)
  }
  return { current, change, paneRef }
}

/** A tab row longer than its space: knows which edge hides items, and brings the chosen one to the middle. */
export function useRow(items: TabsProps["items"], current?: string) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ start: false, end: false })

  useEffect(() => {
    const row = rowRef.current!
    const look = () => {
      const start = row.scrollLeft > 1
      const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1
      setMore((m) => (m.start === start && m.end === end ? m : { start, end }))
    }
    look()
    row.addEventListener("scroll", look, { passive: true })
    addEventListener("resize", look)
    return () => {
      row.removeEventListener("scroll", look)
      removeEventListener("resize", look)
    }
  }, [items])

  // Worked out by hand instead of scrollIntoView, so the page doesn't scroll along.
  const first = useRef(true)
  useEffect(() => {
    const row = rowRef.current!
    const active = row.querySelector<HTMLElement>("[role=tab][aria-selected=true]")
    if (!active) return
    const a = active.getBoundingClientRect()
    const r = row.getBoundingClientRect()
    row.scrollBy({ left: a.x + a.width / 2 - r.x - r.width / 2, behavior: first.current || calm() ? "instant" : "smooth" })
    first.current = false
  }, [current])

  return { rowRef, more }
}
