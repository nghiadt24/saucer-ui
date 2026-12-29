import { useRef } from "react"
import { Button } from "@/components/button/button"
import { Toaster } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import { App } from "./app"
import { Ask } from "./ask"
import { Back } from "./back"
import { catalog } from "./catalog"
import { FooterCard, Header, trial } from "./chrome"
import { Finished } from "./finished"
import { Hero } from "./hero"
import { Install } from "./install"
import { tools } from "./prompts"
import { Paint } from "./paint"
import { Lift } from "./lift"
import { useHomeMotion } from "./motion"
import { Scenery } from "./scenery"
import { Wall } from "./scenes"

const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-8"
const h2 = "text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
const gap = "pt-24 sm:pt-36"
const components = () => { location.href = "/components" }
const start = () => { location.href = trial.href }

export const HomePage = () => <Toaster><Home /></Toaster>

function Home() {
  const page = useRef<HTMLDivElement>(null)
  useHomeMotion(page)
  return (
    <div ref={page} className="overflow-x-clip">
      <Header />

      <main id="top">
        <Hero />

        <section id="install" className={cn(wrap, "scroll-mt-16", gap)}><Install heading={h2} /></section>

        <section className={gap}><App heading={h2} /></section>

        <section className={cn(wrap, gap)}><div data-lift><Lift heading={h2} /></div></section>

        <section className={gap}>
          <div className={cn(wrap, "flex flex-col items-center gap-4 pb-12 text-center")}>
            <h2 className={h2}>One family, whatever you build</h2>
            <p className="max-w-xl text-lg text-pretty text-muted-foreground">Settings, sharing, uploads, errors. Different jobs, same two layers, same corners, same height.</p>
            <Button onClick={components}>See all components</Button>
          </div>
          <Wall />
        </section>

        <section id="screens" className={cn(wrap, "scroll-mt-16", gap)}><Finished heading={h2} /></section>

        <section id="theme" className={cn(wrap, "scroll-mt-16", gap)}><Paint heading={h2} /></section>

        <section className={cn(wrap, gap)}><Back heading={h2} /></section>

        <section className={cn(wrap, gap)}><Ask heading={h2} list={questions} /></section>
      </main>

      <footer className="px-2 pt-24 pb-2 sm:px-3 sm:pt-36 sm:pb-3">
        <Scenery land="dusk" grow="last" className="flex flex-col px-2 pt-14 pb-2 sm:min-h-144 sm:px-3 sm:pt-20 sm:pb-3">
          <div className="flex flex-col items-center gap-6 pb-48 text-center">
            <p data-end-title className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Put your next screen on a Saucer</p>
            <Button tone="solid" onClick={start}>{trial.name}</Button>
          </div>
          <div className="mt-auto"><FooterCard /></div>
        </Scenery>
      </footer>
    </div>
  )
}

export const questions = [
  ["What is Saucer UI?", `A set of ${catalog.length} React components for Tailwind CSS 4 and shadcn, plus seven finished screens. All of it is free and open source, under the MIT license.`],
  ["How is it different from shadcn/ui?", "It installs the same way and reads the same colour names. What changes is the drawing: every card, menu and dialog is a sheet on a tray, so the pieces match without extra work."],
  ["What does it need?", "React 19 and Tailwind CSS 4. Base UI and Lucide are installed with the components that use them."],
  ["Does it work with Next.js?", "Yes, with the App Router too. The files are already marked as client components. Vite works the same way."],
  ["How do I use it with AI?", `Paste one prompt into ${tools}. It reads our guide and adds the source to your project, where you both can change it. The shadcn CLI works by hand too.`],
  ["Will it match my theme?", "It reads the same colour names as shadcn, so buttons, cards and borders take the colours you already have."],
  ["Does it work without a mouse?", "Menus, dialogs, tabs and fields all run from the keyboard. Motion follows the reduced motion setting."],
  ["Can I translate it?", "Built-in labels are in English. One provider changes them all, and Vietnamese is included."],
]
