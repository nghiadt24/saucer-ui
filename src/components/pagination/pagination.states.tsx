import { useState, type ComponentType } from "react"
import type { PaginationProps } from "./pagination"

const onPageChange = () => {}
export const states: { name: string; props: PaginationProps }[] = [
  { name: "Few pages", props: { page: 2, pages: 4, onPageChange } },
  { name: "Last page", props: { page: 12, pages: 12, onPageChange } },
  { name: "Locked", props: { page: 1, pages: 4, onPageChange, disabled: true } },
]

export function Live({ component: Pagination }: { component: ComponentType<PaginationProps> }) {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pages={12} onPageChange={setPage} />
}
