import type { BadgeProps } from "./badge"

export const states: { name: string; props: BadgeProps }[] = [
  { name: "Other", props: { children: "Stopped" } },
  { name: "Running", props: { tone: "active", children: "Creating" } },
  { name: "Finished", props: { tone: "success", children: "Active" } },
  { name: "Needs a look", props: { tone: "danger", children: "Overdue" } },
]
