import { useState } from "react"
import { Button } from "@/components/button/button"
import { Progress } from "@/components/progress/progress"

export default function Example() {
  const [done, setDone] = useState(2)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Progress label="Open your store" value={done / 7} tone={done === 7 ? "success" : "neutral"} note={done === 7 ? "Ready for customers" : `${7 - done} things left`} />
      <div className="flex justify-end">
        <Button onClick={() => setDone(done === 7 ? 0 : done + 1)}>{done === 7 ? "Start over" : "Finish one"}</Button>
      </div>
    </div>
  )
}
