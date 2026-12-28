import { Aperture, LogOut, Settings } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Banner } from "@/components/banner/banner"
import { Button } from "@/components/button/button"
import { Toaster } from "@/components/toast/toast"
import { ImageScreen } from "@/blocks/image-screen/image-screen"
import { useDemoImages } from "@/blocks/image-screen/use-demo-images"
import { demo } from "@/site/image-demo"

export const title = "Image maker screen"
/** Each option is a situation the screen opens in. Offline: every action fails the first time and works on retry. */
export const options = [{ key: "full", name: "Has images" }, { key: "empty", name: "First visit" }, { key: "loading", name: "Loading" }, { key: "offline", name: "Offline" }, { key: "no-quota", name: "Out of quota" }]
const models = [{ id: "quick", name: "Quick", hint: "Rough ideas in a few seconds" }, { id: "detailed", name: "Detailed", hint: "Fine detail, clear text in images" }]
const nothing = () => {}

export default function Screen({ option }: { option: string }) {
  return <Toaster><App option={option} /></Toaster>
}

function App({ option }: { option: string }) {
  const [model, setModel] = useState("quick")
  const [status, setStatus] = useState<"ready" | "loading" | "failed">(option === "loading" ? "loading" : option === "offline" ? "failed" : "ready")
  const tried = useRef(new Set<string>())
  const shaky = option === "offline"
  const trip = async (job: string) => {
    await new Promise((done) => setTimeout(done, 350))
    if (shaky && !tried.current.has(job)) { tried.current.add(job); throw new Error("offline") }
  }
  const { runs, setRuns, on } = useDemoImages(demo, /^(full|no-quota)$/.test(option) ? demo.runs : [], trip, (n) => shaky && n === 1)
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => { setRuns((now) => [...now, ...demo.runs]); setStatus("ready") }, option === "loading" ? 3000 : 1000)
    return () => clearTimeout(timer)
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-state="Image maker screen" className="h-[calc(100dvh-4rem)]">
      <ImageScreen
        {...on} runs={runs} status={status} onRetry={() => setStatus("loading")}
        brand={{ name: "Cloud Studio", mark: <Aperture /> }}
        account={{ name: "Ava Thompson", note: "Team plan", actions: [{ id: "set", name: "Settings", icon: <Settings />, onSelect: nothing }, { id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing }] }}
        welcome={{ title: "What do you want to see?", ideas: ["Pottery cups on a wooden table, early sun", "The sea just before dark", "A meadow after rain, still cloudy"] }}
        prompt={{ models, modelId: model, onModelChange: setModel, placeholder: "Describe the image you want", quotaLeft: option === "no-quota" ? 0 : 0.7 }}
        locked={option === "no-quota"} banner={option === "no-quota" ? <Banner title="No images left today, more at 7 in the morning" action={<Button>Upgrade</Button>} /> : undefined}
      />
    </div>
  )
}
