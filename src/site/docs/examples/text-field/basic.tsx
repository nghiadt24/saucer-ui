import { TextField } from "@/components/text-field/text-field"

export default function Example() {
  return (
    <TextField
      className="w-full max-w-sm"
      label="Project link"
      start={<span className="text-muted-foreground">example.com/</span>}
      defaultValue="spring"
      hint="Letters and dashes only."
    />
  )
}
