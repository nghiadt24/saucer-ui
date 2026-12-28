import { useState, type FormEvent } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { Dialog } from "@/components/dialog/dialog"
import { RadioGroup } from "@/components/radio-group/radio-group"
import { Switch } from "@/components/switch/switch"
import { ChoiceGroup, type ChoiceGroupProps } from "./choice-group"

const viewers = [
  { id: "me", name: "Only me" },
  { id: "team", name: "Whole team", hint: "12 people are in the Design team." },
  { id: "link", name: "Anyone with the link", hint: "Outsiders can view but not edit." },
]

export const states: { name: string; props: ChoiceGroupProps }[] = [
  {
    name: "Error on the whole group",
    props: {
      label: "Export with",
      error: "Choose at least one thing to export.",
      children: (
        <>
          <Checkbox label="Original files" />
          <Checkbox label="Notes" hint="Finished notes are included too." />
        </>
      ),
    },
  },
  {
    name: "Disabled",
    props: {
      label: "Security",
      hint: "Only admins can change this.",
      children: (
        <>
          <Switch label="Two-step verification" defaultChecked disabled />
          <Switch label="Allow sign-in from other countries" disabled />
        </>
      ),
    },
  },
]

const mails = [
  ["comment", "New comment"],
  ["assign", "Assigned to you"],
  ["week", "Weekly summary"],
] as const

export function Live() {
  const [on, setOn] = useState<string[]>(["assign"])
  const [viewer, setViewer] = useState<string>()
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<{ viewer?: string; agree?: string }>({})
  const [done, setDone] = useState(false)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const next = { viewer: viewer ? undefined : "Choose who can see the project.", agree: agree ? undefined : "Tick this box to create the project." }
    flushSync(() => setErrors(next))
    const bad = form.querySelector<HTMLElement>("[aria-invalid=true]")
    ;(bad?.role === "radiogroup" ? bad.querySelector<HTMLElement>("[role=radio][tabindex='0']") : bad)?.focus()
    setDone(!next.viewer && !next.agree)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <RadioGroup
        label="Who can see the project"
        name="viewer"
        options={viewers}
        value={viewer ?? ""}
        onValueChange={(id) => { setViewer(id); setErrors((e) => ({ ...e, viewer: undefined })) }}
        error={errors.viewer}
      />
      <ChoiceGroup label="Email me when">
        <Checkbox label="All" checked={on.length === mails.length} partial={on.length > 0 && on.length < mails.length} onCheckedChange={(all) => setOn(all ? mails.map(([id]) => id) : [])} />
        {mails.map(([id, name]) => (
          <Checkbox key={id} label={name} name="mail" value={id} checked={on.includes(id)} onCheckedChange={(yes) => setOn((v) => (yes ? [...v, id] : v.filter((x) => x !== id)))} />
        ))}
      </ChoiceGroup>
      <ChoiceGroup label="While you work">
        <Switch label="Suggest while writing" hint="Shows faint text, press Tab to accept." defaultChecked />
        <Switch label="Sounds" />
      </ChoiceGroup>
      <Checkbox label="I have the right to use the uploaded files" checked={agree} onCheckedChange={(yes) => { setAgree(yes); setErrors((e) => ({ ...e, agree: undefined })) }} error={errors.agree} />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" tone="solid">Create project</Button>
        <Dialog trigger={<Button>Change viewers</Button>} title="Who can see this project?" confirmLabel="Save">
          <RadioGroup label="Viewers" options={viewers} defaultValue="team" />
        </Dialog>
        <p role="status" className="px-2 text-sm text-muted-foreground">{done && "Project created."}</p>
      </div>
    </form>
  )
}
