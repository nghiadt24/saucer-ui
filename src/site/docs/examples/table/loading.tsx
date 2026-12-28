import { useEffect, useState } from "react"
import { Button } from "@/components/button/button"
import { Table } from "@/components/table/table"

type Member = { id: string; name: string; role: string }

export default function Example() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="w-full">
        <Table<Member>
          label="Members"
          loading={loading}
          hold={3}
          rows={[]}
          columns={[{ id: "name", name: "Name", cell: (r) => r.name }, { id: "role", name: "Role", width: 7, cell: (r) => r.role }]}
          empty={<p className="text-muted-foreground">Nobody here yet. Invite someone.</p>}
        />
      </div>
      <Button onClick={() => setLoading(true)} disabled={loading}>Load again</Button>
    </div>
  )
}
