"use client"

import { useState } from "react"
import { Toaster } from "@/components/toast/toast"
import type { Customer } from "./customer"
import { CustomersScreen } from "./customers-screen"
import { useDemoCustomers } from "./use-demo-customers"

/** The page works right away with sample data. To connect real data, replace `useDemoCustomers`. */
export function CustomersPage({ start }: { start?: Customer[] }) {
  return <Toaster><Demo start={start} /></Toaster>
}

function Demo({ start }: { start?: Customer[] }) {
  const { setCustomers: _, ...demo } = useDemoCustomers(start)
  const [openId, setOpenId] = useState<string | null>(null)
  return <div className="h-dvh"><CustomersScreen {...demo} openId={openId} onOpenChange={setOpenId} /></div>
}
