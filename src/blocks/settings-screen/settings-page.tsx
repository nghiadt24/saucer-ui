"use client"

import { Toaster } from "@/components/toast/toast"
import { SettingsScreen } from "./settings-screen"
import { useDemoSettings } from "./use-demo-settings"

/** The page works right away with sample data. To connect real data, replace `useDemoSettings`. `h-dvh` is the whole window: under your own header use `min-h-0 flex-1` in a column that has a height. */
export function SettingsPage() {
  return <Toaster><Demo /></Toaster>
}

function Demo() {
  return <div className="h-dvh"><SettingsScreen {...useDemoSettings()} /></div>
}
