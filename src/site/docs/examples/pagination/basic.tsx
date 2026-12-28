import { useState } from "react"
import { Pagination } from "@/components/pagination/pagination"

export default function Example() {
  const [page, setPage] = useState(1)
  return (
    <div className="flex w-full max-w-md items-center">
      <Pagination page={page} pages={12} onPageChange={setPage} />
    </div>
  )
}
