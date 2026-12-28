import { Copy, Images, MessageCircle, Settings2, Trash2, UserMinus, Users, type LucideIcon } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { CardGrid } from "@/components/card-grid/card-grid"
import { ChoiceGroup } from "@/components/choice-group/choice-group"
import { Dialog } from "@/components/dialog/dialog"
import { EmptyState } from "@/components/empty-state/empty-state"
import { FileChip } from "@/components/file-chip/file-chip"
import { ProjectCard } from "@/components/project-card/project-card"
import { PromptInput, type PromptFile } from "@/components/prompt-input/prompt-input"
import { RadioGroup } from "@/components/radio-group/radio-group"
import { matches } from "@/components/search-filter/match"
import { SearchFilter } from "@/components/search-filter/search-filter"
import { Select } from "@/components/select/select"
import { Switch } from "@/components/switch/switch"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { useToast } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import { photos as c } from "./photos"
import type { Land } from "./scenery"

/** The four screens of the sample app on the home page. Each one really works, and its data lives only in the page. */
export type Screen = { id: string; name: string; icon: LucideIcon; land: Land; uses: string[]; view: ReactNode }

function Pane({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full min-w-0 flex-col gap-5 p-4 sm:p-8">
      <div className="flex min-h-10 shrink-0 items-center justify-between gap-4"><h3 className="text-2xl font-semibold tracking-tight">{title}</h3>{aside}</div>
      {children}
    </div>
  )
}
const deep = "sm:-mb-8 sm:pb-8"
const scroll = "-mx-2 min-h-0 flex-1 overflow-y-auto px-2 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-field"
const enter = "transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none"

type Line = { id: number; mine?: boolean; text: string; file?: string }
const talk: Line[] = [
  { id: 1, mine: true, text: "Plan the summer fair for me. Two days, about 300 people." },
  { id: 2, text: "Day one is setup and a small opening for partners. Day two is open to everyone, with talks in the morning and music after five. The plan has times and who does what.", file: "fair-plan.pdf" },
]
function Assistant() {
  const [lines, setLines] = useState(talk)
  const [text, setText] = useState("Now write the invitation")
  const [files, setFiles] = useState<PromptFile[]>([])
  const [running, setRunning] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (lines.length > talk.length || running) box.current?.scrollTo({ top: box.current.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }) }, [lines, running])
  const send = (said: string) => {
    setLines((now) => [...now, { id: now.length + 1, mine: true, text: said }])
    setText(""); setFiles([]); setRunning(true)
    timer.current = setTimeout(() => {
      setRunning(false)
      setLines((now) => [...now, { id: now.length + 1, text: "Here is a first draft. It is short, so it fits on one card.", file: "draft-1.pdf" }])
    }, 1300)
  }
  return (
    <Pane title="Assistant">
      <div ref={box} tabIndex={0} role="log" aria-label="Conversation" className={cn(scroll, "flex flex-col gap-5 max-sm:max-h-72")}>
        {lines.map((l) => (
          <div key={l.id} className={cn(enter, "max-w-xl shrink-0", l.mine && "self-end rounded-field bg-accent px-4 py-2.5 text-accent-foreground")}>
            <p className="text-pretty">{l.text}</p>
            {l.file && <div className="pt-3"><FileChip name={l.file} /></div>}
          </div>
        ))}
        {running && <p className={cn(enter, "text-muted-foreground")}>Writing…</p>}
      </div>
      <PromptInput
        label="Message" placeholder="Ask for anything" value={text} onValueChange={setText} status={running ? "running" : "idle"} onSubmit={(p) => send(p.text)}
        onStop={() => { clearTimeout(timer.current); setRunning(false) }} files={files}
        onFilesAdd={(list) => setFiles((now) => [...now, ...list.map((f) => ({ id: crypto.randomUUID(), name: f.name }))])} onFileRemove={(id) => setFiles((now) => now.filter((f) => f.id !== id))}
        models={[{ id: "quick", name: "Quick", hint: "Drafts in seconds" }, { id: "careful", name: "Careful", hint: "Finished work" }]} quotaLeft={0.57}
      />
    </Pane>
  )
}

const kinds = [{ id: "kind", name: "Kind", options: [{ id: "photo", name: "Photos" }, { id: "poster", name: "Posters" }, { id: "space", name: "Spaces" }] }]
const shelf = [
  { id: "1", name: "Summer fair", note: "Edited today", kind: "poster", cover: c.fair },
  { id: "2", name: "Blossom, morning", note: "Edited today", kind: "photo", cover: c.blossom },
  { id: "3", name: "Bottle on stone", note: "Edited yesterday", kind: "photo", cover: c.bottles },
  { id: "4", name: "Show flat", note: "Edited last week", kind: "space", cover: c.room },
  { id: "5", name: "Tableware", note: "Edited last week", kind: "photo", cover: c.cups },
]
function Library() {
  const toast = useToast()
  const [items, setItems] = useState(shelf)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const count = useRef(0)
  const found = items.filter((i) => matches(i.name, [i.kind], query, selected, kinds))
  const add = (item: Omit<(typeof shelf)[number], "id">) => { const id = `new-${++count.current}`; setItems((now) => [{ ...item, id }, ...now]) }
  const remove = (item: (typeof shelf)[number]) => {
    const at = items.indexOf(item)
    setItems((now) => now.filter((i) => i.id !== item.id))
    toast({ title: `${item.name} deleted`, action: { label: "Undo", onClick: () => { setItems((now) => now.toSpliced(at, 0, item)); return { title: `${item.name} is back` } } } })
  }
  return (
    <Pane title="Files" aside={<Button tone="solid" onClick={() => add({ name: "Untitled", note: "Just now", kind: "space", cover: c.room })}>New file</Button>}>
      <SearchFilter label="Find a file" query={query} onQueryChange={setQuery} filters={kinds} selected={selected} onSelectedChange={setSelected} count={found.length} />
      <div className={cn(scroll, deep, "max-sm:max-h-112")} tabIndex={0} role="region" aria-label="All files">
        <CardGrid items={found} label="Files" empty={<EmptyState title="Nothing matches" note="Try a shorter word." actions={[{ id: "clear", name: "Clear search", onSelect: () => { setQuery(""); setSelected([]) } }]} />}>
          {(i) => <ProjectCard variant="single" name={i.name} note={i.note} covers={[i.cover]} onOpen={() => toast({ title: `${i.name} opened` })} actions={[
            { id: "copy", name: "Duplicate", icon: <Copy />, onSelect: () => add({ ...i, name: `${i.name} copy`, note: "Just now" }) },
            { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "You can undo this for a few seconds.", onSelect: () => remove(i) },
          ]} />}
        </CardGrid>
      </div>
    </Pane>
  )
}

const roles = [{ id: "viewer", name: "Viewer", hint: "Can look and comment" }, { id: "editor", name: "Editor", hint: "Can change files" }, { id: "owner", name: "Owner", hint: "Can also manage people" }]
const crew = [["Mai Tran", "owner"], ["Leo Park", "editor"], ["Ana Silva", "editor"], ["Sam Cole", "viewer"]].map(([name, role]) => ({ name, role, email: `${name.split(" ")[0].toLowerCase()}@example.com` }))
function Members() {
  const toast = useToast()
  const field = useRef<HTMLInputElement>(null)
  const [people, setPeople] = useState(crew)
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const invite = () => {
    const to = email.trim().toLowerCase()
    const wrong = !/^\S+@\S+\.\S+$/.test(to) ? "Enter a full email address." : people.some((p) => p.email === to) ? "This person is already here." : ""
    setError(wrong)
    if (wrong) return field.current?.focus()
    setPeople((now) => [...now, { name: to.split("@")[0], email: to, role: "viewer" }])
    setEmail("")
    toast({ title: "Invite sent", detail: `A link is on its way to ${to}.` })
  }
  const remove = (p: (typeof crew)[number], at: number) => {
    setPeople((now) => now.filter((x) => x.email !== p.email))
    toast({ title: `${p.name} removed`, action: { label: "Undo", onClick: () => { setPeople((now) => now.toSpliced(at, 0, p)); return { title: `${p.name} is back` } } } })
  }
  return (
    <Pane title="Members">
      <div className="flex items-start gap-2">
        <TextField ref={field} label="Invite by email" type="email" placeholder="mai@example.com" autoComplete="off" hint="They join as a viewer." error={error || undefined} className="flex-1" value={email} onValueChange={(v) => { setEmail(v); setError("") }} onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) invite() }} />
        <div className="pt-7"><Button tone="solid" onClick={invite}>Invite</Button></div>
      </div>
      <div className={cn(scroll, deep, "max-sm:max-h-88")} tabIndex={0} role="region" aria-label="Everyone here">
        <ul className="flex flex-col divide-y">
          {people.map((p, i) => (
            <li key={p.email} className={cn(enter, "flex items-center gap-3 py-2.5")}>
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-control bg-accent text-sm font-semibold uppercase">{p.name.slice(0, 1)}{p.name.split(" ")[1]?.[0]}</span>
              <span className="mr-auto min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-sm text-muted-foreground max-sm:hidden">{p.email}</span></span>
              <Select label={`Role for ${p.name}`} options={roles} value={p.role} onValueChange={(role) => setPeople((now) => now.map((x) => (x.email === p.email ? { ...x, role } : x)))} />
              <ActionMenu label={p.name} actions={[
                { id: "copy", name: "Copy email", icon: <Copy />, onSelect: () => navigator.clipboard.writeText(p.email).then(() => toast({ title: "Email copied" }), () => toast({ tone: "error", title: "Not copied" })) },
                { id: "remove", name: "Remove", icon: <UserMinus />, danger: true, warning: "They lose access to every file here.", onSelect: () => remove(p, i) },
              ]} />
            </li>
          ))}
        </ul>
      </div>
    </Pane>
  )
}

function Settings() {
  const toast = useToast()
  const [saved, setSaved] = useState({ name: "North Studio", language: "en", share: "team" })
  const [now, setNow] = useState(saved)
  const same = JSON.stringify(saved) === JSON.stringify(now)
  const missing = !now.name.trim()
  return (
    <Pane title="Settings">
      <Tabs variant="line" label="Settings" items={[
        { id: "general", name: "General", content: (
          <div className="flex max-w-xl flex-col gap-5 pt-5">
            <TextField label="Workspace name" value={now.name} error={missing ? "Give the workspace a name." : undefined} onValueChange={(name) => setNow({ ...now, name })} autoComplete="off" />
            <div className="flex items-center justify-between gap-4"><span className="font-medium">Language</span><Select label="Language" value={now.language} onValueChange={(language) => setNow({ ...now, language })} options={[{ id: "en", name: "English" }, { id: "vi", name: "Tiếng Việt" }, { id: "de", name: "Deutsch" }]} /></div>
            <RadioGroup label="New files are shared with" value={now.share} onValueChange={(share) => setNow({ ...now, share })} options={[{ id: "me", name: "Only me" }, { id: "team", name: "My team" }, { id: "link", name: "Anyone with the link" }]} />
            <div className="flex justify-end gap-2"><Button disabled={same} onClick={() => setNow(saved)}>Reset</Button><Button tone="solid" disabled={same || missing} onClick={() => { setSaved(now); toast({ title: "Settings saved" }) }}>Save changes</Button></div>
          </div>
        ) },
        { id: "mail", name: "Email", content: (
          <div className="max-w-xl pt-5"><ChoiceGroup label="Email me about"><Switch label="New comments" hint="As they come in." defaultChecked /><Switch label="Finished exports" hint="One note for each batch." defaultChecked /><Switch label="New members" hint="When someone accepts an invite." /></ChoiceGroup></div>
        ) },
        { id: "close", name: "Delete", content: (
          <div className="flex max-w-xl flex-col items-start gap-4 pt-5"><p className="text-pretty text-muted-foreground">Deleting the workspace removes every file and every member. Nobody can bring it back.</p>
            <Dialog tone="danger" title={`Delete ${saved.name}?`} description="This is a demo, so nothing is really lost." confirmLabel="Delete workspace" cancelLabel="Keep it" onConfirm={() => { toast({ title: "Nothing was deleted" }) }} trigger={<Button>Delete workspace</Button>} /></div>
        ) },
      ]} />
    </Pane>
  )
}

export const screens: Screen[] = [
  { id: "assistant", name: "Assistant", icon: MessageCircle, land: "sea", uses: ["prompt-input", "file-chip", "select"], view: <Assistant /> },
  { id: "files", name: "Files", icon: Images, land: "meadow", uses: ["search-filter", "card-grid", "project-card", "toast"], view: <Library /> },
  { id: "members", name: "Members", icon: Users, land: "clay", uses: ["text-field", "select", "action-menu", "toast"], view: <Members /> },
  { id: "settings", name: "Settings", icon: Settings2, land: "dusk", uses: ["tabs", "radio-group", "switch", "dialog"], view: <Settings /> },
]
