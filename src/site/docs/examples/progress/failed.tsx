import { Progress } from "@/components/progress/progress"

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <Progress label="Importing customers" value={0.64} tone="danger" note="Stopped at row 318, the phone number is missing" />
    </div>
  )
}
