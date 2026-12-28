import type { RadioGroupProps } from "./radio-group"

const viewers = [
  { id: "me", name: "Only me" },
  { id: "team", name: "Whole team", hint: "12 people are in the Design team." },
  { id: "link", name: "Anyone with the link", hint: "Outsiders can view but not edit." },
]

export const states: { name: string; props: RadioGroupProps }[] = [
  { name: "Selected", props: { label: "Who can see the project", defaultValue: "team", options: viewers } },
  { name: "Error, with hint", props: { label: "Who can see the project", hint: "You can change it at any time.", error: "Choose who can see the project.", options: viewers } },
  { name: "One option disabled", props: { label: "Billing period", defaultValue: "year", options: [{ id: "month", name: "Monthly" }, { id: "year", name: "Yearly" }, { id: "two", name: "Two years", disabled: true }] } },
]
