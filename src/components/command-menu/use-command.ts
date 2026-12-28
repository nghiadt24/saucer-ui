import { fold } from "@/lib/fold"
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from "react"

export type Command = {
  id: string
  name: string
  icon?: ReactNode
  /** One sentence with more detail, shown only on the selected row. */
  note?: string
  /** Display only, such as "⌘N". The app binds the keys itself. */
  shortcut?: string
  /** Other words the user might type, such as "dark mode night". */
  keywords?: string
  danger?: boolean
  /** If set, picking this row opens a sub list. */
  items?: Command[]
  /** Return a Promise and the panel waits for it before closing. If it fails, the panel stays and says so. */
  onSelect?: () => void | Promise<unknown>
}

export type CommandGroup = {
  id: string
  name: string
  icon?: ReactNode
  items: Command[]
  /** Results already searched by the server: they are not filtered again by the typed text. */
  remote?: boolean
}

export type CommandMenuProps = {
  groups: CommandGroup[]
  /** Name of the panel for screen readers. */
  label: string
  placeholder?: string
  /** Asking the server. Meanwhile the results in `remote` groups are dimmed and cannot be picked. */
  loading?: boolean
  /** Also called on open or close, with an empty string. */
  onQueryChange?: (query: string) => void
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Sits right in the page. It does not open as a dialog and does not listen for ⌘K. */
  inline?: boolean
}

export type Row = { item: Command; from?: string }
/** `stale`: results for the text typed earlier, kept to avoid a jump but not selectable. */
export type Section = { id: string; name?: string; rows: Row[]; stale?: boolean }

/** Start of the name ranks above the start of a word, which ranks above the middle of a word. The name ranks above keywords. 0 means no match. */
function score(item: Command, from: string, words: string[]) {
  const name = fold(item.name)
  const rest = `${fold(item.keywords ?? "")} ${fold(from)}`
  let sum = 0
  for (const w of words) {
    if (name.startsWith(w)) sum += 5
    else if (name.includes(` ${w}`)) sum += 4
    else if (name.includes(w)) sum += 2
    else if (` ${rest}`.includes(` ${w}`)) sum += 1
    else return 0
  }
  return sum
}

function find(items: Command[], words: string[], from = ""): (Row & { score: number })[] {
  return items.flatMap((item) => {
    const s = score(item, from, words)
    return [...(s ? [{ item, from: from || undefined, score: s }] : []), ...find(item.items ?? [], words, item.name)]
  })
}

export function useCommand({ groups, loading, onQueryChange }: CommandMenuProps, close: () => void) {
  const [query, setQuery] = useState("")
  const [path, setPath] = useState<Command[]>([])
  const [want, setWant] = useState<string>()
  const [busy, setBusy] = useState<string>()
  const [failed, setFailed] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const byKey = useRef(false)
  const alive = useRef(true)
  const id = useId()
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const here = path.at(-1)
  const words = fold(query).split(/\s+/).filter(Boolean)
  let sections: Section[]
  if (words.length) {
    const pool = here ? here.items ?? [] : groups.filter((g) => !g.remote).flatMap((g) => g.items)
    // The same command can be in the recent group and in its own group. Show it only once.
    const seen = new Set<string>()
    const rows = find(pool, words).sort((a, b) => b.score - a.score).filter((r) => !seen.has(r.item.id) && seen.add(r.item.id))
    sections = [{ id: "found", rows }, ...(here ? [] : groups.filter((g) => g.remote).map((g) => ({ id: g.id, name: g.name, stale: loading, rows: g.items.map((item) => ({ item })) })))]
  } else {
    sections = here ? [{ id: here.id, rows: (here.items ?? []).map((item) => ({ item })) }] : groups.map((g) => ({ id: g.id, name: g.name, rows: g.items.map((item) => ({ item })) }))
  }
  sections = sections.filter((s) => s.rows.length)
  // A command can sit in two groups, so the row key includes the group.
  const flat = sections.filter((s) => !s.stale).flatMap((s) => s.rows.map((row) => ({ key: `${s.id}/${row.item.id}`, row })))
  const at = Math.max(0, flat.findIndex((f) => f.key === want || f.row.item.id === want))
  const active = flat[at]

  const type = (text: string) => { setQuery(text); setWant(undefined); setFailed(undefined); onQueryChange?.(text) }
  const back = (steps = 1) => {
    const left = path[path.length - steps]
    setPath(path.slice(0, -steps)); type(""); setWant(left?.id); input.current?.focus()
  }

  const run = async (row: Row | undefined) => {
    if (!row || busy) return
    const { item } = row
    setFailed(undefined)
    if (item.items) { setPath([...path, item]); type(""); input.current?.focus(); return }
    try {
      const result = item.onSelect?.()
      if (result) { setBusy(item.id); await result }
      if (alive.current) close()
    } catch {
      if (alive.current) setFailed(item.id)
    } finally {
      if (alive.current) setBusy(undefined)
    }
  }

  // The selected row scrolls into view when moving with keys. With the mouse the row is already in view.
  useLayoutEffect(() => {
    if (!byKey.current) return
    byKey.current = false
    const box = list.current
    const row = box?.querySelector<HTMLElement>("[aria-selected=true]")
    if (!box || !row) return
    if (at === 0) box.scrollTop = 0
    else row.scrollIntoView({ block: "nearest" })
  })
  useLayoutEffect(() => { if (list.current) list.current.scrollTop = 0 }, [query, path])

  return {
    query, path, here, sections, active, at, busy, failed, input, list, type, back, run,
    count: flat.length,
    listId: `${id}list`,
    rowId: (key: string) => `${id}${key}`,
    inputProps: {
      ref: input,
      role: "combobox" as const,
      "aria-expanded": flat.length > 0,
      "aria-controls": `${id}list`,
      "aria-autocomplete": "list" as const,
      "aria-activedescendant": active ? `${id}${active.key}` : undefined,
      autoComplete: "off", autoCorrect: "off", spellCheck: false, enterKeyHint: "go" as const,
      value: query,
      onKeyDown: (e: KeyboardEvent) => {
        if (e.nativeEvent.isComposing) return
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault()
          if (!flat.length) return
          byKey.current = true
          setWant(flat[(at + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length].key)
        } else if (e.key === "Enter") {
          e.preventDefault()
          run(active?.row)
        } else if (e.key === "Backspace" && !query && path.length) {
          e.preventDefault()
          back()
        }
      },
    },
    rowProps: (key: string, row: Row) => ({
      id: `${id}${key}`,
      role: "option" as const,
      "aria-selected": active?.key === key,
      "aria-busy": busy === row.item.id || undefined,
      // The browser fires events by itself when the list moves under a still mouse. Only count real mouse movement.
      onPointerMove: (e: PointerEvent) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) setWant(key) },
      // Keep focus in the input.
      onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
      onClick: () => { setWant(key); run(row) },
    }),
  }
}

export type CommandState = ReturnType<typeof useCommand>

/** ⌘K or Ctrl K anywhere. Rich text editors take priority, because there it inserts a link. */
export function useHotkey(toggle: () => void, off?: boolean) {
  const latest = useRef(toggle)
  useEffect(() => { latest.current = toggle })
  useEffect(() => {
    if (off) return
    const press = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.repeat || e.defaultPrevented) return
      if (e.target instanceof HTMLElement && e.target.isContentEditable) return
      e.preventDefault()
      latest.current()
    }
    addEventListener("keydown", press)
    return () => removeEventListener("keydown", press)
  }, [off])
}
