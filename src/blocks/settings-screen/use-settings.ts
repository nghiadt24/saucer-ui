import { useState } from "react"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { useWords } from "@/lib/words"
import { cycleOf, isFree, toDate, type Billing, type Cycle, type Invoice, type Member, type Notice, type Plan, type Profile, type Role, type When } from "./settings"
import { en, type SettingsText } from "./text"

type Done = void | Promise<unknown>
export type SectionId = "billing" | "members" | "profile" | "notices" | "invoices"

/** The screen only shows what you pass and calls these functions. If a function returns a Promise the screen waits, and on failure reports it with a retry button. */
export type SettingsScreenProps = {
  /** The name of the workspace. It is typed to confirm deleting it. */
  workspace: string
  profile: Profile
  members: Member[]
  /** Leave it out and there is no email section. */
  notices?: Notice[]
  /** Cheapest first. */
  plans: Plan[]
  billing: Billing
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** Scrolls to this section when it changes, for a link such as /settings?section=members. */
  section?: SectionId
  // Leave out what your app or this person cannot do, and it is not offered.
  onProfile?: (profile: Profile) => Done
  onInvite?: (email: string) => Done
  onRole?: (member: Member, role: Role) => Done
  onRemove?: (member: Member) => Done
  onNotice?: (notice: Notice, on: boolean) => Done
  onPlan?: (plan: Plan, cycle: Cycle) => Done
  onCancel?: () => Done
  /** Takes back a cancelled plan before it ends. */
  onResume?: () => Done
  onPay?: (invoice: Invoice) => Done
  /** Open the page of your payment provider. This screen never asks for a card number. */
  onCard?: () => Done
  onDownload?: (invoice: Invoice) => Done
  onDelete?: () => Done
  /** Only the words you want to change, such as `{ money: (n) => … }`. */
  text?: Partial<SettingsText>
}

export function useSettings({ text: own, ...props }: SettingsScreenProps) {
  const { members, plans, billing } = props
  const text: SettingsText = { ...en, ...own }
  const toast = useToast()
  const words = useWords()
  /** Shown at once, before the app has answered, and dropped when it has. */
  const [ahead, setAhead] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState<string[]>([])
  const [asking, setAsking] = useState<"cancel" | "delete" | null>(null)
  const plan = plans.find((p) => p.id === billing.planId) ?? plans[0]

  const attempt = async (job: () => Done, done: string | undefined, missed: string): Promise<ToastMessage | undefined> => {
    try {
      await job()
      return done ? { title: done } : undefined
    } catch {
      return { tone: "error", title: missed, detail: text.checkConnection, action: { label: words.retry, onClick: () => attempt(job, done, missed) } }
    }
  }
  const run = async (key: string, job: () => Done, done: string | undefined, missed: string) => {
    setBusy((now) => [...now, key])
    const said = await attempt(job, done, missed)
    setBusy((now) => now.filter((k) => k !== key))
    if (said) toast(said)
  }
  const early = async (key: string, value: unknown, job: () => Done, missed: string) => {
    setAhead((now) => ({ ...now, [key]: value }))
    const said = await attempt(job, undefined, missed)
    setAhead((now) => Object.fromEntries(Object.entries(now).filter(([k]) => k !== key)))
    if (said) toast(said)
  }
  return {
    ...props, text, toast, plan, asking, setAsking,
    seats: members.length,
    free: isFree(plan),
    /** The oldest payment that is still open. */
    unpaid: billing.invoices.filter((i) => i.state === "failed").at(-1),
    day: (when: When) => text.day(toDate(when)),
    dayShort: (when: When) => text.dayShort(toDate(when)),
    working: (key: string) => busy.includes(key),
    isOn: (n: Notice) => (ahead[`notice-${n.id}`] as boolean | undefined) ?? n.on,
    setNotice: (n: Notice, on: boolean) => early(`notice-${n.id}`, on, () => props.onNotice?.(n, on), text.noticeFailed(n.name)),
    roleOf: (m: Member) => (ahead[`role-${m.id}`] as Role | undefined) ?? m.role,
    setRole: (m: Member, role: Role) => early(`role-${m.id}`, role, () => props.onRole?.(m, role), text.roleFailed(m.name)),
    remove: (m: Member) => run(`member-${m.id}`, () => props.onRemove?.(m), text.removed(m.name), text.removeFailed(m.name)),
    pay: (i: Invoice) => run("pay", () => props.onPay?.(i), text.paidNow, text.payFailed),
    card: () => run("card", () => props.onCard?.(), undefined, text.cardFailed),
    resume: () => run("resume", () => props.onResume?.(), text.kept(plan.name), text.keepFailed),
    download: (i: Invoice) => run(`invoice-${i.id}`, () => props.onDownload?.(i), undefined, text.downloadFailed),
  }
}
export type SettingsState = ReturnType<typeof useSettings>

/** Work whose failure is said right beside its button, not in a toast. */
export function useJob() {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle")
  return {
    busy: state === "busy", failed: state === "failed",
    clear: () => setState("idle"),
    /** Resolves to true when it worked. */
    run: async (job: () => Done) => {
      setState("busy")
      try { await job(); setState("idle"); return true } catch { setState("failed"); return false }
    },
  }
}

/** A choice of plan that is on the bill but not confirmed yet. */
export function usePlanDraft({ plan, plans, billing, onPlan, toast, text }: SettingsState) {
  const [draft, setDraft] = useState<{ id: string; cycle: Cycle } | null>(null)
  const job = useJob()
  const picked = plans.find((p) => p.id === draft?.id) ?? plan
  const wanted = draft?.cycle ?? billing.cycle
  const cycle = cycleOf(picked, wanted)
  const change = (next: Partial<{ id: string; cycle: Cycle }>) => { job.clear(); setDraft({ id: picked.id, cycle: wanted, ...next }) }
  return {
    picked, wanted, cycle, busy: job.busy, failed: job.failed,
    changed: picked.id !== plan.id || (!isFree(picked) && cycle !== cycleOf(plan, billing.cycle)),
    setPlan: (id: string) => change({ id }),
    setCycle: (next: Cycle) => change({ cycle: next }),
    undo: () => { setDraft(null); job.clear() },
    confirm: async () => {
      if (!(await job.run(() => onPlan?.(picked, cycle)))) return false
      toast({ title: text.changed(picked.name) })
      setDraft(null)
      return true
    },
  }
}
export type PlanDraft = ReturnType<typeof usePlanDraft>
