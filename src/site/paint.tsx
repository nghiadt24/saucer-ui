import { useMemo, useState } from "react"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { Select } from "@/components/select/select"
import { Switch } from "@/components/switch/switch"
import { TextField } from "@/components/text-field/text-field"
import { useToast } from "@/components/toast/toast"
import css from "@/styles/tokens.css?raw"
import { Scenery } from "./scenery"
import { landOf, makeTheme, readBase, start, toCss, toHex } from "./theming/theme"

const base = readBase(css)

/** Paste your brand colour and the components follow. The colour maths is shared with the Theming page. */
export function Paint({ heading }: { heading: string }) {
  const [text, setText] = useState("#0b5cad")
  const [brand, setBrand] = useState(text)
  const theme = useMemo(() => makeTheme(base, { ...start, brand, marks: true }), [brand])
  const paint = (next: string) => { setText(next); setBrand((now) => toHex(next) ?? now) }
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const save = async () => {
    setBusy(true)
    await new Promise((done) => setTimeout(done, 800))
    setBusy(false)
    toast({ title: "Workspace saved" })
  }
  return (
    <div data-theme="brand" className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
      <style>{toCss(theme, "[data-theme=brand]", ".dark [data-theme=brand]")}</style>
      <div data-part="paint" className="max-lg:order-last"><Scenery land={landOf(brand)} grow="middle" className="grid place-items-center px-4 py-10 sm:px-10 sm:py-20">
        <div className="w-full max-w-md rounded-tray border bg-muted p-1 shadow-2">
          <div className="flex flex-col gap-5 rounded-field bg-card p-5 shadow-1">
            <TextField label="Workspace name" defaultValue="North Studio" />
            <div className="flex items-center justify-between gap-4"><span className="text-sm font-medium">New members join as</span><Select label="New members join as" defaultValue="editor" options={[{ id: "viewer", name: "Viewer" }, { id: "editor", name: "Editor" }, { id: "owner", name: "Owner" }]} /></div>
            <Switch label="Weekly summary" hint="Sent on Monday morning." defaultChecked />
            <Checkbox label="Let members invite others" defaultChecked />
          </div>
          <div className="flex justify-end p-2"><Button tone="solid" busy={busy} onClick={save}>Save changes</Button></div>
        </div>
      </Scenery></div>
      <div className="flex flex-col gap-6">
        <h2 className={heading}>It takes your colours</h2>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">Paste the colour of your brand and every component picks it up. Text on it stays readable, in light and in dark.</p>
        <TextField
          className="max-w-sm" label="Your brand colour" value={text} onValueChange={paint} spellCheck={false} autoComplete="off"
          hint={theme.moved ? "Shifted a little to stay readable." : "Six digits, like #0b5cad."}
          error={toHex(text) ? undefined : "Use six digits, like #0b5cad."}
          start={<input type="color" aria-label="Pick a colour" value={brand} onChange={(e) => paint(e.target.value)} className="block size-6 cursor-pointer appearance-none overflow-clip rounded-md bg-transparent outline-none [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />}
        />
        <Button className="self-start" onClick={() => { location.href = "/theming" }}>Change greys and corners too</Button>
      </div>
    </div>
  )
}
