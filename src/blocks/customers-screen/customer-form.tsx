import { useState } from "react"
import { Dialog } from "@/components/dialog/dialog"
import { TextField } from "@/components/text-field/text-field"
import { useToast } from "@/components/toast/toast"
import type { CustomersState, Fields } from "./use-customers"

/** Add or edit, in the same dialog. */
export function CustomerForm({ state }: { state: CustomersState }) {
  const { text, form, setForm, customers } = state
  const toast = useToast()
  // While the dialog is closing, keep the old content so the text does not flash.
  const [fields, setFields] = useState<Fields>({ name: "", email: "" })
  const [seen, setSeen] = useState<typeof form>(null)
  const [left, setLeft] = useState(false)
  if (form && form !== seen) {
    setSeen(form)
    setLeft(false)
    setFields({ name: form.customer?.name ?? "", email: form.customer?.email ?? "" })
  }
  const who = seen?.customer
  const clean = { name: fields.name.trim(), email: fields.email.trim() }
  const taken = customers.find((c) => c.id !== who?.id && c.email.toLowerCase() === clean.email.toLowerCase())
  const wrong = taken ? text.takenEmail(taken.name) : /^\S+@\S+\.\S+$/.test(clean.email) ? undefined : text.badEmail
  return (
    <Dialog
      open={!!form} onOpenChange={(open) => !open && setForm(null)} returnFocus={state.createButton}
      title={who ? text.editTitle : text.create} confirmLabel={who ? text.save : text.createConfirm} confirmDisabled={!clean.name || !!wrong}
      onConfirm={async () => {
        await (who ? state.on.onEdit?.(who, clean) : state.on.onCreate?.(clean))
        toast({ title: who ? text.saved : text.created(clean.name) })
      }}
    >
      <div className="flex flex-col gap-4">
        <TextField label={text.name} value={fields.name} onValueChange={(name) => setFields({ ...fields, name })} />
        <TextField label={text.email} type="email" value={fields.email} onValueChange={(email) => setFields({ ...fields, email })} onBlur={() => setLeft(true)} error={fields.email && (left || taken) ? wrong : undefined} />
      </div>
    </Dialog>
  )
}
