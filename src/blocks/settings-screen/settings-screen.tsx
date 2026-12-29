import { CloudOff, RotateCcw } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { EmptyState } from "@/components/empty-state/empty-state"
import { Switch } from "@/components/switch/switch"
import { useWide } from "@/lib/use-wide"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { BillBar, NextBill } from "./next-bill"
import { SettingsAsks } from "./settings-asks"
import { Bones, Group, QuietAction } from "./settings-parts"
import { MembersGroup, ProfileGroup } from "./settings-people"
import { InvoicesGroup, MoneyBanner, PlanGroup } from "./settings-plan"
import { usePlanDraft, useSettings, type SectionId, type SettingsScreenProps } from "./use-settings"

export type { SettingsScreenProps } from "./use-settings"

/** Wide enough for the settings and the bill to stand side by side. */
const ROOMY = 860

/** Place it inside `Toaster`, in a frame with a height. The next bill stays beside the settings, and whatever costs money shows on it before it is confirmed. */
export function SettingsScreen(props: SettingsScreenProps) {
  const state = useSettings(props)
  const { text, status = "ready", section, plan, billing, free, notices, onNotice, onCancel, onDelete, onRetry } = state
  const words = useWords()
  const root = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const roomy = useWide(root, ROOMY)
  const draft = usePlanDraft(state)
  const [inviting, setInviting] = useState(false)
  // Only this pane scrolls, never the page around it.
  const goTo = useCallback((id: SectionId) => {
    const [box, part] = [pane.current, pane.current?.querySelector(`[data-part="${id}"]`)]
    if (box && part) box.scrollTo({ top: part.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 16, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }, [])
  useEffect(() => { if (section && status === "ready") goTo(section) }, [section, status, goTo])

  const bill = { state, draft, extra: inviting ? 1 : 0 }
  const ready = status === "ready"
  return (
    <div ref={root} className="flex h-full min-h-0 flex-col">
      <div ref={pane} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
        <div className={cn("mx-auto max-w-5xl", roomy && status !== "failed" && "grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-6")}>
          <div className="flex min-w-0 flex-col gap-4">
            <h1 className="pb-1 text-2xl font-semibold">{text.title}</h1>
            {status === "failed" && <div role="alert" className="py-10"><EmptyState title={text.loadFailed} note={text.checkConnection} icon={<CloudOff />} actions={onRetry && [{ id: "retry", name: words.retry, icon: <RotateCcw />, onSelect: onRetry }]} /></div>}
            {status === "loading" && <div role="status" aria-busy aria-label={text.loading} className="flex flex-col gap-4"><Bones rows={3} /><Bones rows={5} /><Bones rows={3} /></div>}
            {ready && <>
              <MoneyBanner state={state} />
              <div data-part="billing"><PlanGroup state={state} draft={draft} /></div>
              <div data-part="members"><MembersGroup state={state} onDraft={setInviting} onPlans={() => goTo("billing")} /></div>
              <div data-part="profile"><ProfileGroup state={state} /></div>
              {!!notices?.length && <div data-part="notices"><Group title={text.notices}><div className="-my-1 flex flex-col">{notices.map((n) => <Switch key={n.id} label={n.name} hint={n.hint} disabled={!onNotice} checked={state.isOn(n)} onCheckedChange={(on) => void state.setNotice(n, on)} />)}</div></Group></div>}
              <div data-part="invoices"><InvoicesGroup state={state} /></div>
              <div className="flex flex-col gap-3 py-2 empty:hidden">
                {onCancel && !free && !billing.ending && <QuietAction name={text.planWhole(plan.name)} note={text.cancelNote(state.dayShort(billing.next))} label={text.cancelPlan} onClick={() => state.setAsking("cancel")} />}
                {onDelete && <QuietAction name={text.deleteWorkspace} note={text.deleteNote} label={text.delete} onClick={() => state.setAsking("delete")} />}
              </div>
            </>}
          </div>
          {roomy && status !== "failed" && <aside aria-label={text.bill} className="sticky top-0 mt-13">{ready ? <NextBill {...bill} /> : <Bones rows={3} />}</aside>}
        </div>
      </div>
      {!roomy && ready && <BillBar {...bill} />}
      <SettingsAsks state={state} />
    </div>
  )
}
