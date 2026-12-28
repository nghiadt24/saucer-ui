import { useState, type ComponentType } from "react"
import type { SelectOption, SelectProps } from "./select"

const options: SelectOption[] = [
  { id: "quick", name: "Quick", hint: "Questions and wording" },
  { id: "balanced", name: "Balanced", hint: "Fits most kinds of work" },
  { id: "deep", name: "Deep reasoning", hint: "Long, multi-step analysis" },
  { id: "research", name: "Research", hint: "Needs a higher plan", disabled: true },
]
const projects: SelectOption[] = Array.from({ length: 14 }, (_, i) => ({ id: `${i}`, name: `Client project ${i + 1}` }))

export const states: { name: string; props: SelectProps }[] = [
  { name: "Long list, no hints", props: { label: "Project", options: projects, placeholder: "Choose a project" } },
  { name: "Nothing chosen", props: { label: "Model", options, placeholder: "Choose a model" } },
  { name: "Disabled", props: { label: "Model", options, defaultValue: "balanced", disabled: true } },
]

export function Live({ component: Component }: { component: ComponentType<SelectProps> }) {
  const [value, setValue] = useState("balanced")
  const [picks, setPicks] = useState(0)
  return (
    <div className="mb-60" data-picks={picks}>
      <Component label="Model" options={options} value={value} onValueChange={(id) => { setValue(id); setPicks(picks + 1) }} />
    </div>
  )
}
