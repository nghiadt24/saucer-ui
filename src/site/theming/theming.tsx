import { useMemo, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { Select } from "@/components/select/select"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { Toaster, useToast } from "@/components/toast/toast"
import { Tooltip, TooltipGroup } from "@/components/tooltip/tooltip"
import { cn } from "@/lib/utils"
import css from "@/styles/tokens.css?raw"
import { Footer, Header } from "../chrome"
import { Snippet } from "../docs/code"
import { Scenery } from "../scenery"
import { Alerts, Invite } from "../scenes"
import { names } from "./names"
import { INK, landOf, makeTheme, readBase, start, toCss, toHex, type Choice } from "./theme"

const base = readBase(css)
const picks = [["Ink", INK], ["Moss", "#1f5f3f"], ["Ocean", "#0b5cad"], ["Plum", "#7b2a72"], ["Clay", "#a8452a"], ["Honey", "#e0a100"]] as const

/** The colour swatch at the end of a row. On a phone it is as tall as the name and the explanation together. */
const side = "col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1"

const part = `[data-theme="spring"] {
  --primary: oklch(0.42 0.09 155);
  --primary-hover: oklch(0.49 0.09 155);
}`

export const ThemingPage = () => <Toaster><Theming /></Toaster>

function Theming() {
  // Open with a colour already applied, so you can see straight away what this page does.
  const [choice, setChoice] = useState<Choice>({ ...start, brand: "#1f5f3f", marks: true })
  const [text, setText] = useState(choice.brand)
  const theme = useMemo(() => makeTheme(base, choice), [choice])
  const code = toCss(theme)
  const toast = useToast()
  const set = (next: Partial<Choice>) => setChoice((now) => ({ ...now, ...next }))
  const paint = (hex: string) => {
    setText(hex)
    const brand = toHex(hex)
    if (brand) set({ brand })
  }
  const copy = () => navigator.clipboard.writeText(code).then(() => toast({ title: "CSS copied" }), () => toast({ tone: "error", title: "Not copied", detail: "Select the code further down and copy it by hand." }))

  return (
    <>
      <style>{toCss(theme, "[data-theme=yours]", ".dark [data-theme=yours]")}</style>
      <Header current="theming" />
      <main>
        {/* The backdrop sits behind and does not wrap the workbench, so open menus are not clipped by the photo frame. */}
        <div className="relative mx-2 mt-2 px-3 pt-14 pb-3 sm:mx-3 sm:mt-3 sm:px-8 sm:pt-20 sm:pb-16">
          <Scenery land={landOf(choice.brand)} first className="absolute inset-0" />
          <div className="relative flex flex-col items-center gap-4 text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Make it look like yours</h1>
            <p className="max-w-lg text-lg text-pretty">Pick a colour and see it on real components. When it looks right, copy the CSS.</p>
          </div>

          <div data-bench className="relative mx-auto mt-12 max-w-5xl rounded-tray border bg-muted p-1 text-card-foreground shadow-2 transition duration-600 ease-pop starting:translate-y-10 starting:opacity-0 motion-reduce:transition-none">
            <div className="grid gap-1 lg:grid-cols-[18rem_minmax(0,1fr)]">
              <section aria-label="Your theme" className="flex flex-col justify-between gap-6 rounded-field bg-card p-5 shadow-1 sm:p-6">
                <div>
                  <TextField
                    label="Main colour" value={text} onValueChange={paint} spellCheck={false} autoComplete="off"
                    hint={theme.moved ? "Shifted a little to stay readable." : "Paste your brand colour."}
                    error={toHex(text) ? undefined : "Use six digits, like #1f5f3f."}
                    start={<input type="color" aria-label="Pick a colour" value={choice.brand} onChange={(e) => paint(e.target.value)} className="block size-6 cursor-pointer appearance-none overflow-clip rounded-md bg-transparent outline-none [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />}
                  />
                  <TooltipGroup side="bottom">
                    <div role="group" aria-label="Ready colours" className="-mx-1.5 flex justify-between pt-3 max-lg:justify-start">
                      {picks.map(([name, hex]) => (
                        <Tooltip key={name}>
                          <button type="button" aria-label={name} aria-pressed={choice.brand === hex} onClick={() => paint(hex)} className="group grid size-10 cursor-pointer place-items-center rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <span style={{ background: hex }} className="size-7 rounded-lg border border-input ring-offset-2 ring-offset-card transition duration-350 ease-spring group-hover:scale-110 group-active:scale-90 group-aria-pressed:ring-2 group-aria-pressed:ring-foreground motion-reduce:transition-none" />
                          </button>
                        </Tooltip>
                      ))}
                    </div>
                  </TooltipGroup>
                </div>
                <Checkbox label="Use it for marks too" hint="Switches, ticks and focus." checked={choice.marks} onCheckedChange={(marks) => set({ marks })} />
                <div className="flex flex-col gap-2">
                  <Row label="Greys"><Select label="Greys" value={choice.grey} onValueChange={(id) => set({ grey: id as Choice["grey"] })} options={[{ id: "neutral", name: "Neutral" }, { id: "warm", name: "Warm" }, { id: "cool", name: "Cool" }]} /></Row>
                  <Row label="Corners"><Select label="Corners" value={choice.corner} onValueChange={(id) => set({ corner: id as Choice["corner"] })} options={[{ id: "sharp", name: "Sharp" }, { id: "soft", name: "Soft" }, { id: "round", name: "Round" }]} /></Row>
                </div>
              </section>
              <section aria-label="Preview" data-theme="yours" data-part="preview" className="relative grid min-w-0 grid-cols-1 content-center rounded-field border bg-background p-3 text-foreground sm:p-6">
                <div className="grid gap-3 sm:gap-5 md:grid-cols-2"><div className="grid min-w-0"><Invite level="h2" /></div><div className="grid min-w-0"><Alerts /></div></div>
              </section>
            </div>
            <div className="flex items-center justify-end gap-2 p-2">
              <p className="mr-auto pl-3 text-sm text-pretty text-muted-foreground max-sm:hidden">You get light and dark together.</p>
              <Button disabled={!code} onClick={() => { setChoice(start); setText(INK) }}>Reset</Button>
              <Button tone="solid" disabled={!code} onClick={copy}>Copy CSS</Button>
            </div>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-24 px-4 pt-24 sm:gap-32 sm:px-8 sm:pt-32">
          <Part title="Your CSS" note="Only what differs from the defaults. Paste it at the end of your global CSS file.">
            {code ? <Snippet code={code} /> : <p className="rounded-tray border bg-muted px-5 py-4 text-muted-foreground">These are the defaults, so there is nothing to add.</p>}
          </Part>

          <Part title="In your project">
            <dl className="flex flex-col divide-y border-y">
              <Fact term="You have a shadcn theme">Keep it. Saucer reads the same names, so components take your colours the moment you add them.</Fact>
              <Fact term="Dark mode">Put the class dark on the html element, or on any part of the page. Everything inside turns dark.</Fact>
              <Fact term="One part of a page">Name a theme and set data-theme on a wrapper. Menus and dialogs opened from inside follow it.<div className="pt-4 text-foreground"><Snippet code={part} /></div></Fact>
            </dl>
          </Part>

          <Part title="Every name" note="The colours are the ones in your theme right now.">
            <Tabs
              variant="line" label="Names"
              items={names.map((group) => ({ id: group.title, name: group.title, content: (<>
                <p aria-hidden className="flex justify-end gap-3 pb-2 text-sm text-muted-foreground"><span className="w-10 text-center">Light</span><span className="w-10 text-center">Dark</span></p>
                <dl className="divide-y border-t">
                  {group.list.map(([name, about]) => {
                    const day = theme.light[name] ?? base.light[name], night = theme.dark[name] ?? base.dark[name]
                    return (
                      <div key={name} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[13rem_minmax(0,1fr)_auto] sm:gap-x-8">
                        <dt className="font-mono text-sm leading-6 font-medium">--{name}</dt>
                        <dd className="col-start-1 text-pretty text-muted-foreground sm:col-start-2">{about}</dd>
                        {name.startsWith("corner") ? <dd className={cn(side, "font-mono text-sm")}>{day}</dd> : !name.startsWith("elevation") && (
                          <dd aria-hidden data-swatches className={cn(side, "flex gap-3")}>{[day, night].map((value, i) => <span key={i} style={{ background: value }} className="size-10 rounded-control border transition-colors duration-350 motion-reduce:transition-none" />)}</dd>
                        )}
                      </div>
                    )
                  })}
                </dl>
              </>) }))}
            />
          </Part>
        </div>
      </main>
      <Footer />
    </>
  )
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{label}</span>{children}</div>

/** Name on the left, content on the right. Every section under the workbench shares one grid. */
function Part({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_1.8fr]">
      <div><h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>{note && <p className="max-w-sm pt-3 text-pretty text-muted-foreground">{note}</p>}</div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return <div className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[13rem_minmax(0,1fr)]"><dt className="font-medium">{term}</dt><dd className="min-w-0 text-pretty text-muted-foreground">{children}</dd></div>
}
