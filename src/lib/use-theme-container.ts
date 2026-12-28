import { useCallback, useState } from "react"

/** Where menus, dialogs and other floating things go: the nearest themed area. Placed in body, a dark area on a light page would open a light menu. */
export function useThemeContainer() {
  const [container, setContainer] = useState<HTMLElement>()
  const ref = useCallback((node: HTMLElement | null) => {
    if (!node) return
    const scope = node.closest<HTMLElement>(".dark, .light, [data-theme]")
    setContainer(scope && scope !== document.documentElement ? scope : document.body)
  }, [])
  return [container, ref] as const
}
