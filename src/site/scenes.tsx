import { Bold, Copy, FolderPlus, Italic, Link, Trash2 } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { ChoiceGroup } from "@/components/choice-group/choice-group"
import { EmptyState } from "@/components/empty-state/empty-state"
import { FileChip } from "@/components/file-chip/file-chip"
import { IconButton } from "@/components/icon-button/icon-button"
import { ProjectCard } from "@/components/project-card/project-card"
import { PromptInput } from "@/components/prompt-input/prompt-input"
import { RadioGroup } from "@/components/radio-group/radio-group"
import { matches } from "@/components/search-filter/match"
import { SearchFilter } from "@/components/search-filter/search-filter"
import { Select } from "@/components/select/select"
import { Switch } from "@/components/switch/switch"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { Toast, useToast } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import { photos as c } from "./photos"

const roles = [{ id: "viewer", name: "Viewer" }, { id: "editor", name: "Editor" }, { id: "owner", name: "Owner" }]

/** Heading level of a scene: h2 when it sits right under the page title, h3 inside the wall. */
type Level = "h2" | "h3"

/** A sheet on a tray, the frame every scene shares. */
export function Tray({ title, level: Title = "h3", note, actions, className, children }: { title?: string; level?: Level; note?: string; actions?: ReactNode; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("flex w-full flex-col rounded-tray border bg-muted p-1 text-card-foreground shadow-2", className)}>
      <div className="flex flex-1 flex-col gap-5 rounded-field bg-card p-5 shadow-1">
        {title && <div><Title className="text-lg font-semibold tracking-tight">{title}</Title>{note && <p className="text-pretty text-muted-foreground">{note}</p>}</div>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center justify-end gap-2 p-2">{actions}</div>}
    </div>
  )
}

export function Invite({ level }: { level?: Level }) {
  const toast = useToast()
  const field = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState("")
  const [wrong, setWrong] = useState(false)
  const send = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setWrong(true); return field.current?.focus() }
    toast({ title: "Invite sent", detail: `A link is on its way to ${email.trim()}.` })
    setEmail("")
  }
  return (
    <Tray level={level} title="Invite to North Studio" actions={<Button tone="solid" onClick={send}>Send invite</Button>}>
      <TextField
        ref={field} label="Email" type="email" placeholder="mai@example.com" autoComplete="off" hint="They get a link by email." error={wrong ? "Enter a full email address." : undefined}
        value={email} onValueChange={(next) => { setEmail(next); setWrong(false) }} onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) send() }}
      />
      <Row label="Role"><Select label="Role" defaultValue="editor" options={roles} /></Row>
      <Checkbox label="Let them invite others" />
    </Tray>
  )
}
const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex items-center justify-between gap-4"><span className="font-medium">{label}</span>{children}</div>

export function Alerts() {
  return <Tray level="h2" title="Tell me about"><Switch label="New comments" hint="As they come in." defaultChecked /><Switch label="Finished exports" hint="One note for each batch." defaultChecked /><Switch label="Product news" hint="About once a month." /></Tray>
}
export function Share() {
  const toast = useToast()
  return (
    <Tray level="h2" title="Share Spring launch" actions={<><Button onClick={() => toast({ title: "Link copied" })}>Copy link</Button><Button tone="solid" onClick={() => toast({ title: "Spring launch published" })}>Publish</Button></>}>
      <RadioGroup label="Who can see it" defaultValue="link" options={[{ id: "me", name: "Only me" }, { id: "team", name: "My team" }, { id: "link", name: "Anyone with the link" }]} />
    </Tray>
  )
}
function Print() {
  const toast = useToast()
  return (
    <Tray title="Print the price list" actions={<Button tone="solid" onClick={() => toast({ title: "Sent to the printer" })}>Print</Button>}>
      <div className="flex flex-col gap-2">
        <Row label="Paper"><Select label="Paper" defaultValue="a4" options={[{ id: "a4", name: "A4" }, { id: "a3", name: "A3" }, { id: "letter", name: "Letter" }]} /></Row>
        <Row label="Colour"><Select label="Colour" defaultValue="full" options={[{ id: "full", name: "Full colour" }, { id: "grey", name: "Greyscale" }]} /></Row>
        <Row label="Copies"><Select label="Copies" defaultValue="20" options={["1", "20", "50"].map((n) => ({ id: n, name: n }))} /></Row>
      </div>
    </Tray>
  )
}
export function Today() {
  const list = (items: string[], done: number) => <ChoiceGroup label="To do">{items.map((t, i) => <Checkbox key={t} label={t} defaultChecked={i < done} />)}</ChoiceGroup>
  return <Tabs variant="sheet" label="Week" items={[{ id: "today", name: "Today", count: 3, content: list(["Pick the cover", "Send the brief", "Book the photographer"], 1) }, { id: "next", name: "Next", count: 2, content: list(["Check print proofs", "Write the caption"], 0) }]} />
}
function Notes() {
  const [on, setOn] = useState(["Bold"])
  return (
    <Tray actions={<div role="toolbar" aria-label="Text style" className="mr-auto flex gap-1">{([["Bold", Bold], ["Italic", Italic], ["Add link", Link]] as const).map(([n, Icon]) => <IconButton key={n} aria-label={n} aria-pressed={on.includes(n)} className="cursor-pointer aria-pressed:bg-accent aria-pressed:text-foreground" onClick={() => setOn(on.includes(n) ? on.filter((o) => o !== n) : [...on, n])}><Icon aria-hidden /></IconButton>)}</div>}>
      <p className={cn("text-pretty", on.includes("Bold") && "font-semibold", on.includes("Italic") && "italic", on.includes("Add link") && "underline underline-offset-4")}>Shoot in the morning, when the light comes in low from the left.</p>
    </Tray>
  )
}
function Brief() {
  const all = ["fair-brief.pdf", "floor-plan.fig", "logo.svg"]
  const [files, setFiles] = useState(all)
  return (
    <Tray title="Files for the brief" actions={<Button onClick={() => setFiles(all)} disabled={files.length === all.length}>Put files back</Button>}>
      <div className="flex min-h-9 flex-wrap gap-2">{files.map((f) => <FileChip key={f} name={f} onRemove={() => setFiles(files.filter((x) => x !== f))} />)}</div>
    </Tray>
  )
}
const kinds = [{ id: "kind", name: "Kind", options: [{ id: "photo", name: "Photos" }, { id: "film", name: "Films" }, { id: "page", name: "Pages" }] }]
const library = [["Blossom, morning", "photo"], ["Bottle on stone", "photo"], ["Fair teaser", "film"], ["Spring price list", "page"], ["Flat tour", "film"], ["Studio welcome", "page"]]
function Find() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const found = library.filter(([name, kind]) => matches(name, [kind], query, selected, kinds))
  return (
    <Tray>
      {/* Keep room for the chip row and the list, so filtering does not move the cards below. */}
      <div className="flex min-h-58 flex-col gap-5">
      <SearchFilter label="Find a file" query={query} onQueryChange={setQuery} filters={kinds} selected={selected} onSelectedChange={setSelected} />
      <ul aria-label="Files" className="flex flex-col divide-y">
        {found.slice(0, Math.max(2, 4 - selected.length)).map(([name, kind]) => <li key={name} className="flex items-center justify-between gap-4 py-2 transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"><span className="truncate font-medium">{name}</span><span className="text-sm text-muted-foreground">{kinds[0].options.find((o) => o.id === kind)!.name}</span></li>)}
        {!found.length && <li className="py-2 text-muted-foreground">Nothing matches. Try a shorter word.</li>}
      </ul>
      </div>
    </Tray>
  )
}
function Export() {
  const toast = useToast()
  const [on, setOn] = useState(["PNG"])
  return (
    <Tray title="Export Spring launch" actions={<Button tone="solid" disabled={!on.length} onClick={() => toast({ title: `Exported as ${on.join(", ")}` })}>Export</Button>}>
      <ChoiceGroup label="File types">{["PNG", "PDF", "SVG"].map((t) => <Checkbox key={t} label={t} checked={on.includes(t)} onCheckedChange={(yes) => setOn(yes ? [...on, t] : on.filter((x) => x !== t))} />)}</ChoiceGroup>
    </Tray>
  )
}
/** A card that leaves keeps its space, because the cards below must not jump. Undo puts it back. */
function useLeave() {
  const toast = useToast()
  const [gone, setGone] = useState(false)
  const leave = (title: string, back: string) => {
    setGone(true)
    toast({ title, action: { label: "Undo", onClick: () => { setGone(false); return { title: back } } } })
  }
  const seat = { inert: gone, className: cn("transition duration-300 ease-soft motion-reduce:transition-none", gone && "invisible scale-96 opacity-0") }
  return { leave, seat }
}
function Card({ name, covers, single }: { name: string; covers: string[]; single?: boolean }) {
  const toast = useToast()
  const { leave, seat } = useLeave()
  return (
    <div {...seat}>
      <ProjectCard name={name} note="Edited today" covers={covers} variant={single ? "single" : "stack"} onOpen={() => toast({ title: `${name} opened` })} actions={[
        { id: "copy", name: "Duplicate", icon: <Copy />, onSelect: () => toast({ title: `${name} duplicated` }) },
        { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Every file inside goes with it.", onSelect: () => leave(`${name} deleted`, `${name} is back`) },
      ]} />
    </div>
  )
}
function Ask() {
  const toast = useToast()
  return <PromptInput label="Ask for a draft" defaultValue="Three captions for the bottle photo" onSubmit={() => toast({ title: "Draft requested" })} models={[{ id: "quick", name: "Quick" }, { id: "careful", name: "Careful" }]} quotaLeft={0.57} />
}
/** A click switches between two sentences of the same height. */
function Moved() {
  const [back, setBack] = useState(false)
  const flip = () => setBack(!back)
  return <Toast message={{ title: back ? "3 files are back in place" : "Moved 3 files to trash", action: { label: back ? "Move again" : "Undo", onClick: flip } }} left={6} total={8} onAction={flip} />
}
function Failed() {
  const { leave, seat } = useLeave()
  return <div {...seat}><Toast message={{ tone: "error", title: "Invite not sent", detail: "Check your connection.", action: { label: "Try again", onClick: () => {} } }} left={5} total={8} onAction={() => leave("Invite sent", "Invite taken back")} onClose={() => leave("Message closed", "Message is back")} /></div>
}
/** Creating fills the empty spot with a card, deleting empties it again. */
function Nothing() {
  const toast = useToast()
  const [made, setMade] = useState(false)
  if (made) return (
    <div className="transition duration-350 ease-spring starting:scale-95 starting:opacity-0 motion-reduce:transition-none">
      <ProjectCard name="New project" note="Just now" covers={[c.fair]} variant="single" onOpen={() => toast({ title: "New project opened" })} actions={[{ id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Nothing is in it yet.", onSelect: () => setMade(false) }]} />
    </div>
  )
  return <Tray><EmptyState title="No projects yet" note="Start one and it shows up here." actions={[{ id: "new", name: "New project", icon: <FolderPlus />, onSelect: () => { setMade(true); toast({ title: "New project created" }) } }]} /></Tray>
}

const columns: ReactNode[][] = [
  [<Find />, <Card name="Product photos" covers={[c.bottles, c.room, c.blossom]} />, <Notes />],
  [<Card name="Spring launch" covers={[c.blossom]} single />, <Invite />, <Failed />],
  [<Ask />, <Today />, <Card name="Tableware shoot" covers={[c.cups]} single />],
  [<Print />, <Moved />, <Nothing />],
  [<Export />, <Card name="Show flat" covers={[c.room]} single />, <Brief />],
]

/** A wall of scenes you can really use. The first screen has Share and Alerts and the sample app has the member list, so none of them repeat here. Bleeds off both edges on large screens and fades out at the bottom. */
export function Wall({ className }: { className?: string }) {
  return (
    <div data-part="wall" className={cn("wall mx-auto grid max-w-480 items-start gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5", className)}>
      {columns.map((items, i) => (
        <div key={i} data-column className={cn("flex min-w-0 flex-col gap-5", i === 0 && "max-sm:hidden", i === 1 && "max-sm:hidden", i === 3 && "max-lg:hidden xl:flex", i === 3 && "lg:max-xl:hidden", i === 4 && "max-2xl:hidden")}>
          {items.map((item, j) => <div key={j}>{item}</div>)}
        </div>
      ))}
    </div>
  )
}
