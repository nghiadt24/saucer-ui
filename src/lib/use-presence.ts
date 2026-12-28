import { useEffect, useState } from "react"

type Entry<T> = { item: T; entering: boolean; leaving: boolean }

/** Holds the items of the previous render, read when one of them is gone from the new list. */
function keep<T>(first: T) {
  let held = first
  return { get: () => held, set: (next: T) => { held = next } }
}

/** An animated list: removed items stay, marked `leaving`, until `drop` is called. */
export function usePresence<T extends { id: string }>(items: T[]) {
  const [list, setList] = useState<Entry<T>[]>(() => items.map((item) => ({ item, entering: false, leaving: false })))
  const wanted = items.map((i) => i.id).join("\n")
  const [seen, setSeen] = useState(wanted)
  const [last] = useState(() => keep(items))
  useEffect(() => { last.set(items) })

  if (wanted !== seen) {
    setSeen(wanted)
    const next = items.map((item): Entry<T> => {
      const old = list.find((e) => e.item.id === item.id)
      return { item, entering: old ? old.entering : true, leaving: false }
    })
    list.forEach((old, i) => {
      if (items.some((item) => item.id === old.item.id)) return
      const before = next.findIndex((e) => e.item.id === list[i - 1]?.item.id)
      next.splice(before + 1, 0, { ...old, item: last.get().find((i) => i.id === old.item.id) ?? old.item, leaving: true })
    })
    setList(next)
  }

  const drop = (id: string) => setList((now) => now.filter((e) => !(e.leaving && e.item.id === id)))
  // Items still in the list always use the latest version. Items on their way out keep their last one.
  return { list: list.map((e) => ({ ...e, item: items.find((i) => i.id === e.item.id) ?? e.item })), drop }
}
