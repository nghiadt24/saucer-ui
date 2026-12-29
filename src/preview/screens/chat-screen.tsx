import { LogOut, Settings, Sparkle } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { ChatScreen } from "@/blocks/chat-screen/chat-screen"
import { useDemoChats } from "@/blocks/chat-screen/use-demo-chats"
import { Banner } from "@/components/banner/banner"
import { Button } from "@/components/button/button"
import { Toaster, useToast } from "@/components/toast/toast"
import { demo } from "@/site/chat-demo"

export const title = "AI chat screen"
/** Each option is a situation the screen opens in. Offline: every action fails the first time and works on retry. */
export const options = [{ key: "full", name: "Has chats" }, { key: "empty", name: "First visit" }, { key: "loading", name: "Loading" }, { key: "offline", name: "Offline" }, { key: "no-quota", name: "Out of quota" }, { key: "gone", name: "Dead link" }, { key: "slow", name: "Slow, text only" }]
const models = [{ id: "quick", name: "Quick", hint: "Questions and wording fixes" }, { id: "deep", name: "Deep thinking", hint: "Long, many-step analysis" }]
const nothing = () => {}

export default function Screen({ option }: { option: string }) {
  return <Toaster><App option={option} /></Toaster>
}

function App({ option }: { option: string }) {
  const [openId, setOpenId] = useState<string | null>(option === "gone" ? "no-longer-here" : null)
  const [model, setModel] = useState("quick")
  const [status, setStatus] = useState<"ready" | "loading" | "failed">(option === "loading" ? "loading" : option === "offline" ? "failed" : "ready")
  const full = /^(full|no-quota|gone)$/.test(option)
  const tried = useRef(new Set<string>())
  const trip = async (job: string) => {
    document.body.dataset.trips = `${document.body.dataset.trips ?? ""} ${job}`
    const fails = option === "offline" && !tried.current.has(job)
    await new Promise((done) => setTimeout(done, option === "slow" ? 2000 : 350))
    if (fails) { tried.current.add(job); throw new Error("offline") }
  }
  const { threads, setThreads, on } = useDemoChats(demo, openId, full ? demo.threads : [], trip)
  const toast = useToast()
  useEffect(() => {
    if (status !== "loading") return
    const timer = setTimeout(() => { setThreads((now) => [...now, ...demo.threads]); setStatus("ready") }, option === "loading" ? 3000 : 1000)
    return () => clearTimeout(timer)
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-state="AI chat screen" className="h-[calc(100dvh-4rem)]">
      <ChatScreen
        {...on} threads={threads} status={status} onRetry={() => setStatus("loading")} openId={openId} onOpenChange={setOpenId}
        brand={{ name: "Cloud Assistant", mark: <Sparkle /> }}
        account={{ name: "Ava Thompson", actions: [{ id: "set", name: "Settings", icon: <Settings />, onSelect: nothing }, { id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing }] }}
        welcome={{ title: "What are we doing today?", ideas: ["Write a year-end meeting email", "Pick four photos for the shop page", "Schedule next week's posts"] }}
        prompt={{ attach: option !== "slow", models, modelId: model, onModelChange: setModel, placeholder: "Ask more or hand over a task", quotaLeft: option === "no-quota" ? 0 : 0.7 }}
        locked={option === "no-quota"} banner={option === "no-quota" ? <Banner title="No questions left today, more at 7 in the morning" action={<Button>Upgrade</Button>} /> : undefined}
        onRate={nothing} onDownload={(result) => toast({ title: `Downloaded ${result.title}` })}
      />
    </div>
  )
}
