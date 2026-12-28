import { ArrowUp, Plus } from "lucide-react"
import type { IconButtonProps } from "./icon-button"

export const states: { name: string; props: IconButtonProps }[] = [
  { name: "Secondary", props: { "aria-label": "Attach files", children: <Plus aria-hidden /> } },
  { name: "Secondary, disabled", props: { "aria-label": "Attach files", disabled: true, children: <Plus aria-hidden /> } },
  { name: "Primary", props: { "aria-label": "Send", tone: "solid", children: <ArrowUp aria-hidden /> } },
  { name: "Primary, disabled", props: { "aria-label": "Send", tone: "solid", disabled: true, children: <ArrowUp aria-hidden /> } },
]
