import type { ReactNode } from "react"
import { Toaster } from "@/components/toast/toast"

export function Providers({ children }: { children: ReactNode }) {
  return <Toaster>{children}</Toaster>
}
