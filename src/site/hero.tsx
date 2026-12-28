import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useState } from "react"
import { Button } from "@/components/button/button"
import { catalog } from "./catalog"
import { trial } from "./chrome"
import { firstAsk, useCopyPrompt } from "./prompts"
import { Scenery, Thumb, type Land } from "./scenery"
import { Alerts, Share } from "./scenes"

const places: { land: Land; name: string; paint: string }[] = [
  { land: "clay", name: "Clay", paint: "clay" },
  { land: "sea", name: "Ink", paint: "ink" },
  { land: "dusk", name: "Plum", paint: "plum" },
  { land: "meadow", name: "Moss", paint: "moss" },
]

/** First screen: big type on the left, real components on the right. Picking a place changes both the scenery and the component colours. */
export function Hero() {
  const copy = useCopyPrompt()
  const [{ at, before }, setPlace] = useState<{ at: (typeof places)[number]; before?: Land }>({ at: places[0] })
  const go = (land: Land) => setPlace((now) => ({ at: places.find((p) => p.land === land)!, before: now.at.land }))
  return (
    <section data-hero data-paint={at.paint} className="px-2 pt-2 sm:px-3 sm:pt-3">
      <Scenery land={at.land} before={before} first={!before} className="grid gap-10 px-5 py-10 sm:px-[max(3rem,calc(50%-46rem))] lg:min-h-[calc(100svh-5.5rem)] lg:grid-cols-[1.25fr_1fr] lg:py-[min(3.5rem,5svh)]">
        <div className="flex flex-col justify-between gap-8 sm:gap-12 lg:gap-8">
          <div data-intro className="flex flex-col items-start gap-6">
            <h1 className="text-6xl leading-[0.92] font-semibold tracking-tighter sm:text-8xl lg:text-7xl xl:max-w-[6em] xl:text-[min(9rem,14svh,9vw)]">Components that sit together</h1>
            <p className="max-w-md text-lg text-pretty sm:text-xl">{catalog.length} React components for Tailwind and shadcn, drawn as one set. Your AI adds them, and your screens match.</p>
            <div className="flex flex-wrap gap-2">
              <Button tone="solid" onClick={() => { location.href = trial.href }}>{trial.name}</Button>
              <Button onClick={() => copy(firstAsk)}>Copy the AI prompt</Button>
            </div>
          </div>
          <RadioGroup data-places aria-label="Pick a place" value={at.land} onValueChange={(land) => go(land as Land)} className="flex gap-2 sm:gap-3">
            {places.map((p) => (
              <Radio.Root key={p.land} value={p.land} className="group cursor-pointer rounded-field outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                <span className="block rounded-field border bg-card p-1 text-card-foreground shadow-1 transition duration-350 ease-spring group-hover:-translate-y-1 group-active:scale-92 group-data-checked:-translate-y-2 group-data-checked:shadow-2 motion-reduce:transition-none">
                  <Thumb land={p.land} className="h-12 w-16 rounded-xl sm:h-14 sm:w-22" />
                  <span className="block pt-1 pb-0.5 text-center text-sm text-muted-foreground group-data-checked:font-semibold group-data-checked:text-card-foreground">{p.name}</span>
                </span>
              </Radio.Root>
            ))}
          </RadioGroup>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-4 lg:mr-0"><div data-side><Share /></div><div data-side><Alerts /></div></div>
      </Scenery>
    </section>
  )
}
