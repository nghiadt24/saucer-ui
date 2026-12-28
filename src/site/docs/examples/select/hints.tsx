import { Select } from "@/components/select/select"

export default function Example() {
  return (
    <Select
      label="Image size"
      placeholder="Pick a size"
      options={[
        { id: "small", name: "Small", hint: "For chat and email. Loads fast." },
        { id: "large", name: "Large", hint: "For the web. Sharp on most screens." },
        { id: "print", name: "Print", hint: "Needs an original over 4000 px wide.", disabled: true },
      ]}
    />
  )
}
