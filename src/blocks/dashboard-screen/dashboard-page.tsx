"use client"

import { DashboardScreen } from "./dashboard-screen"
import { useDemoDashboard } from "./use-demo-dashboard"

/** The page works right away with sample numbers. To connect real ones, replace `useDemoDashboard`. `h-dvh` is the whole window: under your own header use `min-h-0 flex-1` in a column that has a height. */
export function DashboardPage() {
  return <div className="h-dvh"><DashboardScreen {...useDemoDashboard()} /></div>
}
