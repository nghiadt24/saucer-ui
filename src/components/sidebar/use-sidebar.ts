import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import type { MenuAction } from "@/components/action-menu/action-menu"

export type NavItem = {
  id: string
  name: string
  icon?: ReactNode
  /** If set, the item is a real link. With a router, intercept it in `onNavigate`. */
  href?: string
  /** Number of things waiting. */
  count?: number
  /** This item's own three dot menu, such as renaming or deleting a chat. */
  actions?: MenuAction[]
}

export type NavGroup = {
  id: string
  name: string
  /** Stands for the whole group when the sidebar is collapsed. */
  icon: ReactNode
  items: NavItem[]
  loading?: boolean
  /** A short sentence for when the group has no items. */
  empty?: string
}

export type SidebarProps = {
  /** Name of the app or workspace. With `actions`, press it to switch workspace. */
  brand: { name: string; mark: ReactNode; actions?: MenuAction[] }
  groups: NavGroup[]
  /** The most common action, placed above the list. */
  primary?: { name: string; icon: ReactNode; onSelect: () => void }
  account: { name: string; note?: string; src?: string; actions: MenuAction[] }
  /** `id` of the open item, or of the group while the item has not loaded. Leave it out and the component keeps it. */
  current?: string
  defaultCurrent?: string
  onNavigate?: (id: string, event: React.MouseEvent) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The page being viewed. */
  children: ReactNode
  className?: string
}

/** From this width up the sidebar sits beside the page. Matches `@xl` in the classes. */
const WIDE = 576

export function useSidebar(props: SidebarProps) {
  const { groups, onNavigate, onOpenChange } = props
  const [innerCurrent, setCurrent] = useState(props.defaultCurrent)
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? true)
  const [sheet, setSheet] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const current = props.current ?? innerCurrent
  const open = props.open ?? innerOpen
  const setOpen = (next: boolean) => {
    setInnerOpen(next)
    onOpenChange?.(next)
  }

  // If the window is widened while the phone menu is open, close it, since the sidebar is back.
  useEffect(() => {
    const watch = new ResizeObserver(([box]) => box.contentRect.width >= WIDE && setSheet(false))
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [])

  const toggle = useRef(() => {})
  useEffect(() => { toggle.current = () => setOpen(!open) })
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      // While writing rich text, ⌘B means bold.
      if (e.target instanceof HTMLElement && e.target.isContentEditable) return
      e.preventDefault()
      toggle.current()
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [])

  const group = groups.find((g) => g.id === current || g.items.some((i) => i.id === current))
  return {
    root, current, open, setOpen, sheet, setSheet, group,
    here: group?.items.find((i) => i.id === current),
    go: (id: string, e: React.MouseEvent) => {
      onNavigate?.(id, e)
      // Opening in a new tab leaves this page unchanged.
      if (e.metaKey || e.ctrlKey || e.shiftKey) return
      setCurrent(id)
      setSheet(false)
    },
  }
}

export type SidebarState = ReturnType<typeof useSidebar>

/** Moves the highlight patch to the open item. If the item is hidden, the patch fades. */
export function useMark() {
  const box = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const place = () => {
      if (!box.current || !mark.current) return
      const row = box.current.querySelector("[data-here]")
      const shown = !!row && !row.closest("[inert]")
      mark.current.style.opacity = shown ? "1" : "0"
      if (!shown) return
      const [to, from] = [row.getBoundingClientRect(), box.current.getBoundingClientRect()]
      mark.current.style.translate = `0 ${to.top - from.top}px`
      mark.current.style.height = `${to.height}px`
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(box.current!)
    // The first time it is placed directly. After that it slides.
    const frame = requestAnimationFrame(() => { if (mark.current) mark.current.dataset.ready = "" })
    return () => { watch.disconnect(); cancelAnimationFrame(frame) }
  })
  return { box, mark }
}
