import { Aperture } from "lucide-react"
import { useState } from "react"
import { ImageScreen } from "@/blocks/image-screen/image-screen"
import { useDemoImages } from "@/blocks/image-screen/use-demo-images"
import { Toaster } from "@/components/toast/toast"
import { DemoBar } from "./demo-bar"
import { demo } from "./image-demo"

const models = [{ id: "quick", name: "Quick", hint: "Rough ideas in a few seconds" }, { id: "detailed", name: "Detailed", hint: "Fine detail, clear text in images" }]

export const ImagesDemo = () => <><DemoBar current="/images" /><Toaster><App /></Toaster></>

function App() {
  const [model, setModel] = useState("quick")
  const { runs, on } = useDemoImages(demo)
  return (
    <main className="h-[calc(100dvh-4rem)]">
      <ImageScreen
        {...on} runs={runs}
        brand={{ name: "Studio", mark: <Aperture /> }} account={{ name: "Ava Thompson", note: "Team plan", actions: [] }}
        welcome={{ title: "What do you want to see?", ideas: ["Pottery cups on a wooden table, early sun", "The sea just before dark", "A meadow after rain, still cloudy"] }}
        prompt={{ models, modelId: model, onModelChange: setModel, placeholder: "Describe the image you want", quotaLeft: 0.7 }}
      />
    </main>
  )
}
