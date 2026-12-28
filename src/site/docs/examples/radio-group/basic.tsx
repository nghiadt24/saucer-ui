import { RadioGroup } from "@/components/radio-group/radio-group"

export default function Example() {
  return (
    <RadioGroup
      className="w-full max-w-72"
      label="Who can see this"
      defaultValue="team"
      options={[
        { id: "me", name: "Only me" },
        { id: "team", name: "My team", hint: "Everyone in North Studio." },
        { id: "link", name: "Anyone with the link" },
      ]}
    />
  )
}
