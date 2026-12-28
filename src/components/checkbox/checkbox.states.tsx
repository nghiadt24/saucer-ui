import type { CheckboxProps } from "./checkbox"

export const states: { name: string; props: CheckboxProps }[] = [
  { name: "Not ticked", props: { label: "I have the right to use the uploaded files" } },
  { name: "Ticked, with hint", props: { label: "Notes", hint: "Finished notes are included too.", defaultChecked: true } },
  { name: "Partly ticked", props: { label: "Photos in the post", partial: true } },
  { name: "Error", props: { label: "I agree to the terms", error: "Tick this box to continue." } },
  { name: "Disabled", props: { label: "Edit history", hint: "Needs the Team plan.", disabled: true } },
]
