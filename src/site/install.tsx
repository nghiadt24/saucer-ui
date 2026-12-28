import { Check } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { Select } from "@/components/select/select"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { useToast } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import css from "@/styles/tokens.css?raw"
import { ask, tools, useCopyPrompt } from "./prompts"
import { Scenery } from "./scenery"
import { makeTheme, readBase, start, toCss } from "./theming/theme"

const brand = "#0b5cad"
const theme = toCss(makeTheme(readBase(css), { ...start, brand, marks: true, corner: "sharp" }), "[data-look=brand]", ".dark [data-look=brand]")

/** The three jobs people most often hand to an AI. The steps are what the guide at /skill.md tells it to do. */
const jobs = [
  { id: "new", name: "New screen", prompt: ask("build a form for booking a room: a name, a room and a button."), steps: ["Read the Saucer guide", "Added text field, select and button", "Built the booking form"] },
  { id: "restyle", name: "Restyle", prompt: ask("restyle the booking form with it. Keep everything it does today."), steps: ["Listed what the form does today", "Swapped in text field, select and button", "Kept the same fields and the same action"] },
  { id: "brand", name: "Your brand", prompt: ask(`make it ours: brand colour ${brand}, sharper corners, light and dark.`), steps: ["Found your colours in the CSS file", "Set the brand colour for light and dark", "Tightened the corners in one place"] },
]
const total = 5

/** One piece of the screen. Before its turn, the spot is a dashed outline or its older version. */
function Piece({ on, old, children }: { on: boolean; old?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none", !old && "rounded-control border border-dashed", on && "opacity-0")}>{old}</div>
      <div data-piece inert={!on} className={cn("relative transition duration-500 ease-spring motion-reduce:transition-none", !on && "translate-y-6 scale-90 opacity-0")}>{children}</div>
    </div>
  )
}

const plain = "border border-input bg-card px-2 text-sm"
function Form({ job, step }: { job: string; step: number }) {
  const toast = useToast()
  const old = job === "restyle", ready = job === "brand" ? 3 : step - 2
  const bare = old && ready < 1
  return (
    <div data-look={job === "brand" && step > 2 ? "brand" : undefined} className={cn("w-full border p-1 text-card-foreground transition-all duration-500 ease-pop motion-reduce:transition-none", bare ? "rounded-none bg-card" : "rounded-tray bg-muted shadow-2")}>
      <div className={cn("flex flex-col gap-4 bg-card p-5 transition-all duration-500 ease-pop motion-reduce:transition-none", bare ? "rounded-none" : "rounded-field shadow-1")}>
        <p className="text-lg font-semibold tracking-tight">Book a room</p>
        <Piece on={ready > 0} old={old && <div className="flex flex-col gap-1"><span className="text-sm">Your name</span><span className={cn(plain, "h-7")} /></div>}>
          <TextField label="Your name" placeholder="Mai Tran" hint="It shows on the door." autoComplete="off" />
        </Piece>
        <Piece on={ready > 1} old={old && <div className="flex h-full items-center gap-2 text-sm">Room<span className={cn(plain, "bg-muted")}>Garden</span></div>}>
          <div className="flex items-center justify-between gap-4"><span className="font-medium">Room</span><Select label="Room" defaultValue="garden" options={[{ id: "garden", name: "Garden", hint: "Seats 4" }, { id: "attic", name: "Attic", hint: "Seats 8" }, { id: "hall", name: "Hall", hint: "Seats 30" }]} /></div>
        </Piece>
      </div>
      <div className="flex justify-end p-2">
        <Piece on={ready > 2} old={old && <span className="flex h-full items-center justify-end"><span className={cn(plain, "bg-muted py-0.5")}>Book room</span></span>}>
          <Button tone="solid" onClick={() => toast({ title: "Room booked" })}>Book room</Button>
        </Piece>
      </div>
    </div>
  )
}

/** Runs once when it nears the middle of the screen. With motion turned off, the result shows straight away. */
function useSteps() {
  const box = useRef<HTMLDivElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  // The HTML is prerendered in its finished state, so it reads fine without JavaScript.
  const [step, setStep] = useState(total)
  const run = () => {
    timers.current.forEach(clearTimeout)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStep(total)
    setStep(0)
    timers.current = [400, 1300, 2200, 2550, 2900].map((at, i) => setTimeout(() => setStep(i + 1), at))
  }
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setStep(0)
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); run() } }, { rootMargin: "0px 0px -25%" })
    seen.observe(box.current!)
    const all = timers
    return () => { seen.disconnect(); all.current.forEach(clearTimeout) }
  }, [])
  return { box, step, run }
}

/** You paste one line to your AI and the screen beside it changes step by step. */
export function Install({ heading }: { heading: string }) {
  const [id, setId] = useState("new")
  const { box, step, run } = useSteps()
  const copy = useCopyPrompt()
  const job = jobs.find((j) => j.id === id)!
  const show = (on: boolean) => cn("transition duration-400 ease-pop motion-reduce:transition-none", !on && "translate-y-3 opacity-0")
  return (
    <div data-part="install">
      <style>{theme}</style>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 pb-12 text-center">
        <h2 className={heading}>Ask your AI to build with it</h2>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">Paste one prompt into {tools}. It reads our guide, adds the parts and fits them to your project.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div ref={box} className="flex min-w-0 flex-col rounded-bar border bg-muted p-1.5 text-card-foreground shadow-2">
          <div className="flex-1 rounded-tray bg-card p-4 shadow-1 sm:p-6">
            <Tabs variant="track" label="What to ask for" value={id} onValueChange={(next) => { setId(next); run() }} items={jobs.map((j) => ({ id: j.id, name: j.name, content: (
              <div className="flex min-h-88 flex-col justify-between gap-8 pt-6 sm:min-h-80">
                <p data-prompt className="max-w-md self-end rounded-field bg-accent px-4 py-3 text-pretty wrap-anywhere text-accent-foreground">{j.prompt}</p>
                <ul className="flex flex-col divide-y">
                  {j.steps.map((text, i) => <li key={text} className={cn(show(step > i), "flex items-center gap-3 py-3")}><Check aria-hidden className="size-4 shrink-0 text-signal-ink" />{text}</li>)}
                </ul>
              </div>
            ) }))} />
          </div>
          <div className="flex flex-wrap items-center gap-2 p-2"><Button onClick={run}>Play again</Button><Button tone="solid" className="ml-auto" onClick={() => copy(job.prompt)}>Copy prompt</Button></div>
        </div>
        <Scenery land="dusk" className="flex items-center justify-center px-4 py-12 sm:px-10"><div className="w-full max-w-md"><Form job={id} step={step} /></div></Scenery>
      </div>
    </div>
  )
}
