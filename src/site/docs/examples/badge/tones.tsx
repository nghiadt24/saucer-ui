import { Badge } from "@/components/badge/badge"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>Paused</Badge>
      <Badge tone="active">Running</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="danger">Failed</Badge>
    </div>
  )
}
