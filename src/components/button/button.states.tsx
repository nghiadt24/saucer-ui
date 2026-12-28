import type { ButtonProps } from "./button"

export const states: { name: string; props: ButtonProps }[] = [
  { name: "Primary", props: { tone: "solid", children: "Save name" } },
  { name: "Secondary", props: { children: "Later" } },
  { name: "Danger", props: { tone: "danger", children: "Delete project" } },
  { name: "Busy", props: { tone: "solid", busy: true, children: "Send invite" } },
  { name: "Disabled", props: { tone: "solid", disabled: true, children: "Save name" } },
]
