import { useEffect, useRef, useState } from "react"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { useWords } from "@/lib/words"
import type { Customer } from "./customer"
import { archiving, en, type CustomersText } from "./text"

type Done = void | Promise<unknown>
export type Fields = { name: string; email: string }

/** The screen only shows `customers` and calls these functions. If a function returns a Promise the screen waits, and on failure reports it with a retry button. */
export type CustomersScreenProps = {
  customers: Customer[]
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** Fetches `invoices` when a customer without them is opened. Clear `failed` when it starts, set it if it fails. */
  onLoad?: (customer: Customer) => void
  // Leave out what your app cannot do, and its buttons are not shown.
  onCreate?: (fields: Fields) => Done
  onEdit?: (customer: Customer, fields: Fields) => Done
  onRemove?: (customers: Customer[]) => Done
  /** `onRemove` keeps the records on your side: the screen says Archive, not Delete. */
  archive?: boolean
  onRemind?: (customer: Customer) => Done
  onExport?: (customers: Customer[]) => Done
  /** The open customer. The app holds it, so it can be opened from a link or a command menu. */
  openId: string | null
  onOpenChange: (id: string | null) => void
  /** Only the words you want to change, such as `{ name: "Company", money: (n) => … }`. */
  text?: Partial<CustomersText>
}

export function useCustomers({ customers, status = "ready", text: own, openId, onOpenChange, ...on }: CustomersScreenProps) {
  const text: CustomersText = { ...en, ...(on.archive && archiving), ...own }
  const toast = useToast()
  const words = useWords()
  const [form, setForm] = useState<{ customer?: Customer } | null>(null)
  const [reminding, setReminding] = useState<string>()
  const [missed, setMissed] = useState<string>()
  const list = useRef<HTMLDivElement>(null)
  const createButton = useRef<HTMLButtonElement>(null)

  const attempt = async (job: () => Done, done: ToastMessage, missed: string): Promise<ToastMessage> => {
    try {
      await job()
      return done
    } catch {
      return { tone: "error", title: missed, detail: text.checkConnection, action: { label: words.retry, onClick: () => attempt(job, done, missed) } }
    }
  }
  const current = customers.find((c) => c.id === openId)
  const bare = !!current && !current.invoices
  // Not when `failed` clears: the retry button has already called `onLoad`.
  useEffect(() => { if (bare && !current?.failed) on.onLoad?.(current) }, [bare, openId]) // eslint-disable-line react-hooks/exhaustive-deps
  const opener = (id: string) => list.current?.querySelector<HTMLElement>(`[data-row="${id}"] [data-opener]`)
  return {
    customers, status, text, on, form, setForm, list, createButton, reminding, missed,
    /** A deleted customer closes by itself. */
    current,
    open: (c: Customer) => onOpenChange(c.id),
    close: () => {
      const id = openId
      onOpenChange(null)
      if (id) requestAnimationFrame(() => opener(id)?.focus())
    },
    opener,
    /** Reminding from the row menu does not open the detail. */
    remind: async (c: Customer) => { toast(await attempt(() => on.onRemind?.(c), { title: text.reminded(c.name) }, text.remindFailed)) },
    /** Reminding from the detail: errors show next to the button, because the open sheet covers the way to toasts. */
    remindHere: async (c: Customer) => {
      setMissed(undefined)
      setReminding(c.id)
      try {
        await on.onRemind?.(c)
        toast({ title: text.reminded(c.name) })
      } catch {
        setMissed(c.id)
      }
      setReminding(undefined)
    },
    remove: async (gone: Customer[]) => { toast(await attempt(() => on.onRemove?.(gone), { title: text.removed(gone.length) }, text.removeFailed)) },
    /** In the table, the table reports errors itself and keeps the selection. */
    removeMany: async (gone: Customer[]) => { await on.onRemove?.(gone); toast({ title: text.removed(gone.length) }) },
    exportMany: async (picked: Customer[]) => { await on.onExport?.(picked); toast({ title: text.exported(picked.length) }) },
  }
}
export type CustomersState = ReturnType<typeof useCustomers>
