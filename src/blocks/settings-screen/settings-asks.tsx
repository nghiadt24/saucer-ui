import { useState } from "react"
import { Dialog } from "@/components/dialog/dialog"
import { TextField } from "@/components/text-field/text-field"
import type { SettingsState } from "./use-settings"

/** The two questions that are worth stopping for. */
export function SettingsAsks({ state }: { state: SettingsState }) {
  const { text, asking, setAsking, billing, plan, workspace, onCancel, onDelete, toast } = state
  const [typed, setTyped] = useState("")
  const until = state.dayShort(billing.next)
  return (
    <>
      <Dialog
        tone="danger" open={asking === "cancel"} onOpenChange={(open) => !open && setAsking(null)}
        title={text.cancelAsk(plan.name)} description={text.cancelWarning(until)} confirmLabel={text.cancelPlan} cancelLabel={text.keep(plan.name)}
        onConfirm={async () => { await onCancel?.(); toast({ title: text.ends(plan.name, until) }) }}
      />
      <Dialog
        tone="danger" open={asking === "delete"} onOpenChange={(open) => { if (!open) { setAsking(null); setTyped("") } }}
        title={text.deleteAsk(workspace)} description={text.deleteWarning} confirmLabel={text.deleteWorkspace} confirmDisabled={typed.trim() !== workspace} onConfirm={onDelete}
      >
        <TextField label={text.typeToConfirm(workspace)} autoComplete="off" value={typed} onValueChange={setTyped} />
      </Dialog>
    </>
  )
}
