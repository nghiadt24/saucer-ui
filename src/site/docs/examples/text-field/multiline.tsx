import { TextField } from "@/components/text-field/text-field"

export default function Example() {
  return (
    <TextField
      multiline
      optional
      className="w-full max-w-sm"
      label="Note for the printer"
      defaultValue="Matte paper, please. Leave a white edge around the photo."
    />
  )
}
