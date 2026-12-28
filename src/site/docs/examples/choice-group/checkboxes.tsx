import { Checkbox } from "@/components/checkbox/checkbox"
import { ChoiceGroup } from "@/components/choice-group/choice-group"

export default function Example() {
  return (
    <ChoiceGroup className="w-full max-w-72" label="Tell me about" hint="By email, once a day.">
      <Checkbox label="New comments" defaultChecked />
      <Checkbox label="Finished exports" />
      <Checkbox label="Product news" />
    </ChoiceGroup>
  )
}
