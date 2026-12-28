import { useState } from "react"
import { Banner } from "@/components/banner/banner"
import { Button } from "@/components/button/button"

export default function Example() {
  const [used, setUsed] = useState(0.86)
  return (
    <div className="w-full">
      <Banner title={`You've used ${Math.round(used * 100)}% of this month's credits`} meter={used} action={<Button tone="solid" onClick={() => setUsed(0.43)}>Upgrade</Button>}>
        At this pace they run out on Thursday.
      </Banner>
    </div>
  )
}
