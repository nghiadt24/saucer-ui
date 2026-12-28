import { useEffect, useState } from "react"
import { Button } from "@/components/button/button"
import { Loading } from "@/components/loading/loading"

const people = ["Mai Tran", "Leo Park"]

export default function Example() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="w-full">
        <Loading loading={loading} label="Loading members" shape="row" count={2}>
          <ul>
            {people.map((name) => (
              <li key={name} className="flex min-h-14 flex-col justify-center px-3">
                <span className="font-medium">{name}</span>
                <span className="text-sm text-muted-foreground">Editor</span>
              </li>
            ))}
          </ul>
        </Loading>
      </div>
      <Button onClick={() => setLoading(true)} disabled={loading}>Load again</Button>
    </div>
  )
}
