import { useState, type ComponentType, type FormEvent } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/button/button"
import { Dialog } from "@/components/dialog/dialog"
import type { TextFieldProps } from "./text-field"

export const states: { name: string; props: TextFieldProps }[] = [
  { name: "Empty, with hint", props: { label: "Project name", placeholder: "Spring launch", hint: "The whole team sees this name." } },
  { name: "Filled, no hint", props: { label: "Email", type: "email", defaultValue: "ana@example.com" } },
  { name: "Error", props: { label: "Email", type: "email", defaultValue: "ana@example", error: "The email is missing its ending, such as .com." } },
  { name: "Text before and after", props: { label: "Monthly budget", inputMode: "numeric", defaultValue: "2,500,000", start: "Up to", end: "USD", hint: "We warn you before it runs out." } },
  { name: "Multiline, optional", props: { label: "Notes", multiline: true, optional: true, defaultValue: "Prefer photos taken outdoors.\nAvoid red." } },
  { name: "Disabled", props: { label: "Team code", disabled: true, defaultValue: "DESIGN-04", hint: "Only admins can change it." } },
]

export function Live({ component: TextField }: { component: ComponentType<TextFieldProps> }) {
  const [values, setValues] = useState({ name: "", path: "", rename: "Spring launch" })
  const [errors, setErrors] = useState<Partial<typeof values>>({})
  const [done, setDone] = useState(false)
  const bind = (key: keyof typeof values) => ({
    value: values[key],
    error: errors[key],
    onValueChange: (next: string) => {
      setValues((v) => ({ ...v, [key]: next }))
      setErrors((e) => ({ ...e, [key]: undefined }))
      setDone(false)
    },
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const next = {
      name: values.name.trim() ? undefined : "Enter a name so the team knows the project.",
      path: /^[a-z0-9-]+$/.test(values.path) ? undefined : "Use only unaccented lowercase letters, numbers and hyphens.",
    }
    flushSync(() => setErrors(next))
    form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()
    setDone(!next.name && !next.path)
  }

  return (
    <div className="flex flex-col gap-6">
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <TextField label="Project name" hint="The whole team sees this name." {...bind("name")} />
        <TextField label="Address" start="example.com/" autoCapitalize="none" spellCheck={false} hint="For example: spring-launch" {...bind("path")} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" tone="solid">Create project</Button>
          <Dialog
            trigger={<Button>Rename project</Button>}
            title="Rename project"
            confirmLabel="Save name"
            confirmDisabled={!values.rename.trim()}
          >
            <TextField label="New name" hint="Old links still work." {...bind("rename")} />
          </Dialog>
          <p role="status" className="px-2 text-sm text-muted-foreground">{done && "Project created."}</p>
        </div>
      </form>
    </div>
  )
}
