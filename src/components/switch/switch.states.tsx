import type { SwitchProps } from "./switch"

export const states: { name: string; props: SwitchProps }[] = [
  { name: "On, with hint", props: { label: "Auto-save drafts", hint: "Saves each time you stop typing.", defaultChecked: true } },
  { name: "Off", props: { label: "Sounds" } },
  { name: "Locked", props: { label: "Two-step verification", hint: "Only admins can change this.", defaultChecked: true, disabled: true } },
]
