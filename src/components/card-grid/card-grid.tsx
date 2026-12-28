import { useLayoutEffect, useRef, type ReactNode } from "react"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"

export type CardGridProps<T extends { id: string }> = {
  /** In the order to show. Just change this array and the grid takes care of the motion. */
  items: T[]
  children: (item: T) => ReactNode
  /** Name of the grid for screen readers. */
  label: string
  /** Shown in the middle when there are no cards, usually an EmptyState. */
  empty?: ReactNode
}

const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), [tabindex='0']"

/** Picks its columns from the width it has. New cards pop in, removed ones shrink, the rest slide to their new place. */
export function CardGrid<T extends { id: string }>({ items, children, label, empty }: CardGridProps<T>) {
  const { list, drop } = usePresence(items)
  const root = useRef<HTMLDivElement>(null)
  const grid = useGlide(list.map((e) => e.item.id + (e.leaving ? " leaving" : "")).join("\n"))
  const held = useRef<string>(null)
  const fresh = new Map(items.map((i) => [i.id, i]))

  // The button just pressed goes away with its card, so move focus to the next card. Focus elsewhere is left alone.
  const leave = (id: string, el: HTMLElement) => {
    if (held.current === id && (document.activeElement === document.body || el.contains(document.activeElement))) {
      const all = [...el.parentElement!.children]
      const at = all.indexOf(el)
      const near = [...all.slice(at + 1), ...all.slice(0, at).reverse()].find((e) => !(e as HTMLElement).inert)
      const target = near?.querySelector<HTMLElement>(FOCUSABLE) ?? root.current
      target?.focus({ preventScroll: true })
    }
    drop(id)
  }

  return (
    <div ref={root} tabIndex={-1} className="outline-none">
      {list.length === 0 ? empty && <div className="grid min-h-120 content-center">{empty}</div> : (
        <ul ref={grid} aria-label={label} className="relative grid grid-cols-[repeat(auto-fill,minmax(min(100%,--spacing(72)),1fr))] gap-4">
          {list.map(({ item, entering, leaving }) => (
            <li
              key={item.id}
              data-id={item.id}
              inert={leaving}
              // React events also bubble from a menu opened by the card, even though the menu sits elsewhere in the page.
              onFocus={() => { held.current = item.id }}
              onTransitionEnd={(e) => e.target === e.currentTarget && leaving && leave(item.id, e.currentTarget)}
              className={cn("min-w-0 transition duration-300 ease-pop motion-reduce:duration-1", entering && "starting:scale-80 starting:opacity-0", leaving && "scale-80 opacity-0 duration-180")}
            >
              {children(fresh.get(item.id) ?? item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const cardsIn = (list: HTMLElement | null) => [...(list?.querySelectorAll<HTMLElement>(":scope > [data-id]") ?? [])]
const measure = (list: HTMLElement | null) => new Map(cardsIn(list).map((el) => [el.dataset.id!, { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }]))

/** Remembers where each card is. When the order changes, cards slide from the old spot, or from wherever they are mid-slide. */
function useGlide(order: string) {
  const ref = useRef<HTMLUListElement>(null)
  const spots = useRef(new Map<string, { x: number; y: number; w: number; h: number }>())

  useLayoutEffect(() => {
    const cards = cardsIn(ref.current)
    // A leaving card is pinned where it was and takes no cell, so the grid doesn't grow a row and drop back.
    // When every card goes, leave them in place so the grid keeps its height until the empty state shows.
    const stay = cards.some((el) => !el.inert)
    for (const el of cards) {
      const spot = spots.current.get(el.dataset.id!)
      Object.assign(el.style, el.inert && stay && spot ? { position: "absolute", left: `${spot.x}px`, top: `${spot.y}px`, width: `${spot.w}px`, height: `${spot.h}px` } : { position: "", left: "", top: "", width: "", height: "" })
    }
    const next = measure(ref.current)
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    for (const el of cards) {
      const old = spots.current.get(el.dataset.id!)
      const spot = next.get(el.dataset.id!)!
      if (!old || calm || (old.x === spot.x && old.y === spot.y)) continue
      const [dx = 0, dy = 0] = getComputedStyle(el).translate.split(" ").map((v) => parseFloat(v) || 0)
      el.getAnimations().filter((a) => a.id === "glide").forEach((a) => a.cancel())
      el.animate({ translate: [`${old.x - spot.x + dx}px ${old.y - spot.y + dy}px`, "0 0"] }, { id: "glide", duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    }
    spots.current = next
  }, [order])

  // Resizing the window changes the columns: remember the new spots without sliding.
  const filled = order !== ""
  useLayoutEffect(() => {
    if (!ref.current) return
    const watch = new ResizeObserver(() => { spots.current = measure(ref.current) })
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [filled])
  return ref
}
