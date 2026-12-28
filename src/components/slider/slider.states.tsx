import { useState, type ComponentType } from "react"
import type { SliderProps } from "./slider"

export const states: { name: string; props: SliderProps }[] = [
  { name: "Few steps", props: { label: "Images", min: 1, max: 4, defaultValue: 3, format: (n) => `${n} ${n === 1 ? "image" : "images"}` } },
  { name: "With both ends", props: { label: "Stick to the prompt", step: 5, defaultValue: 60, ends: ["Loose", "Word for word"] } },
  { name: "Locked", props: { label: "Post length", defaultValue: 40, disabled: true } },
]

export function Live({ component: Slider }: { component: ComponentType<SliderProps> }) {
  const [people, setPeople] = useState(5)
  return (
    <div className="flex flex-col gap-3 rounded-field border bg-card p-5 text-card-foreground">
      <Slider label="Number of users" min={1} max={50} value={people} onValueChange={setPeople} format={(n) => `${n} ${n === 1 ? "person" : "people"}`} />
      <p className="text-sm text-muted-foreground tabular-nums">${(people * 4).toLocaleString("en-US")} a month</p>
    </div>
  )
}
