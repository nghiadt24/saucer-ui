import { useState, type ComponentType } from "react"
import { DateRangePicker, type DatePickerProps } from "./date-picker"
import type { DateRange } from "./dates"

export const states: { name: string; props: DatePickerProps }[] = [
  { name: "Only some days", props: { label: "Visit", min: "2027-01-04", max: "2027-01-22", defaultValue: "2027-01-06", required: true } },
  { name: "In a form", props: { label: "Start", name: "start", defaultValue: "2027-02-01", className: "w-full max-w-60 border bg-muted" } },
  { name: "Locked", props: { label: "Start", defaultValue: "2027-02-01", disabled: true } },
]

export function Live({ component: DatePicker }: { component: ComponentType<DatePickerProps> }) {
  const [due, setDue] = useState<string | null>(null)
  const [dates, setDates] = useState<DateRange | null>({ from: "2026-12-10", to: "2026-12-20" })
  return (
    <div className="flex flex-col gap-3 rounded-field border bg-card p-5 text-sm text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><span className="font-medium">Due date</span><DatePicker label="Due date" value={due} onValueChange={setDue} /></div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><span className="font-medium">Report dates</span><DateRangePicker label="Report dates" value={dates} onValueChange={setDates} /></div>
      <output className="text-muted-foreground tabular-nums">{due ?? "none"}, {dates ? `${dates.from}/${dates.to}` : "none"}</output>
    </div>
  )
}
