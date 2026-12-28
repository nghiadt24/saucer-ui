import { useState } from "react"

type Entry<T> = { item: T; entering: boolean; leaving: boolean }

/** An animated list: removed items stay, marked `leaving`, until `drop` is called. */
export function usePresence<T extends { id: string }>(items: T[]) {
  const [list, setList] = useState<Entry<T>[]>(() => items.map((item) => ({ item, entering: false, leaving: false })))
  const wanted = items.map((i) => i.id).join("\n")
  const [seen, setSeen] = useState(wanted)

  if (wanted !== seen) {
    setSeen(wanted)
    const next = items.map((item): Entry<T> => {
      const old = list.find((e) => e.item.id === item.id)
      return { item, entering: old ? old.entering : true, leaving: false }
    })
    list.forEach((old, i) => {
      if (items.some((item) => item.id === old.item.id)) return
      const before = next.findIndex((e) => e.item.id === list[i - 1]?.item.id)
      next.splice(before + 1, 0, { ...old, leaving: true })
    })
    setList(next)
  }

  const drop = (id: string) => setList((now) => now.filter((e) => !(e.leaving && e.item.id === id)))
  return { list, drop }
}
