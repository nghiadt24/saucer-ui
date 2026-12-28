import { useState } from "react"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { ChoiceGroup } from "@/components/choice-group/choice-group"

const days = ["Monday", "Wednesday", "Friday"]

export default function Example() {
  const [picked, setPicked] = useState<string[]>([])
  const [error, setError] = useState<string>()
  return (
    <form
      className="flex w-full max-w-72 flex-col items-start gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setError(picked.length ? undefined : "Pick at least one day.")
      }}
    >
      <ChoiceGroup className="w-full" label="Send the summary on" error={error}>
        {days.map((day) => (
          <Checkbox
            key={day}
            label={day}
            checked={picked.includes(day)}
            onCheckedChange={(on) => {
              setPicked(on ? [...picked, day] : picked.filter((d) => d !== day))
              setError(undefined)
            }}
          />
        ))}
      </ChoiceGroup>
      <Button type="submit" tone="solid">Save days</Button>
    </form>
  )
}
