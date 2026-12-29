import { CodeField } from "@/components/code-field/code-field"

export default function Example() {
  return <CodeField label="Meeting PIN" length={4} name="pin" hint="Four digits, in the invite." />
}
