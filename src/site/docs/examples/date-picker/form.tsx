import { DatePicker } from "@/components/date-picker/date-picker"

export default function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2 text-sm">
      <label htmlFor="visit" className="font-medium">Visit</label>
      <DatePicker
        required
        id="visit"
        name="visit"
        label="Visit"
        min="2027-01-04"
        max="2027-01-22"
        defaultValue="2027-01-06"
        className="w-full border bg-muted"
      />
    </div>
  )
}
