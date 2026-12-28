"use client"

import { Aperture, Settings } from "lucide-react"
import { useState } from "react"
import { Toaster } from "@/components/toast/toast"
import { demoImages } from "./demo-images"
import { ImageScreen } from "./image-screen"
import { useDemoImages } from "./use-demo-images"

const models = [{ id: "fast", name: "Fast", hint: "Rough ideas in a few seconds" }, { id: "fine", name: "Fine", hint: "More detail, readable text in images" }]

/** The page works right away with sample data. To connect real data, replace `useDemoImages`. */
export function ImagePage() {
  return <Toaster><Demo /></Toaster>
}

function Demo() {
  const [model, setModel] = useState("fast")
  const { runs, on } = useDemoImages(demoImages)
  return (
    <div className="h-dvh">
      <ImageScreen
        {...on} runs={runs}
        brand={{ name: "Studio", mark: <Aperture /> }}
        account={{ name: "Ava Thompson", actions: [{ id: "settings", name: "Settings", icon: <Settings />, onSelect: () => {} }] }}
        welcome={{ title: "What do you want to see?", ideas: ["Paper-cut mountains at sunrise", "A calm sea under a full moon"] }}
        prompt={{ models, modelId: model, onModelChange: setModel, placeholder: "Describe your image" }}
      />
    </div>
  )
}
