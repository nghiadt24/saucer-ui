import { useState } from "react"
import { DateRangePicker } from "@/components/date-picker/date-picker"
import type { DateRange } from "@/components/date-picker/dates"

export default function Example() {
  const [dates, setDates] = useState<DateRange | null>({ from: "2027-01-05", to: "2027-01-12" })
  return <DateRangePicker label="Report dates" value={dates} onValueChange={setDates} />
}
