import { Archive, Copy, Trash2 } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { Checkbox } from "@/components/checkbox/checkbox"
import { Dialog } from "@/components/dialog/dialog"
import { FileChip } from "@/components/file-chip/file-chip"
import { RadioGroup } from "@/components/radio-group/radio-group"
import { Select } from "@/components/select/select"
import { Switch } from "@/components/switch/switch"
import { TextField } from "@/components/text-field/text-field"
import { Toaster, useToast } from "@/components/toast/toast"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { catalog } from "../catalog"
import { Footer, Header, link } from "../chrome"
import { Snippet } from "../docs/code"
import { Scenery } from "../scenery"
import { ask, tools, useCopyPrompt } from "../prompts"
import { register } from "../seo"

const pieces = ["text-field", "file-chip", "select", "radio-group", "switch", "action-menu", "dialog", "toast"]
const nameOf = (id: string) => catalog.find((c) => c.id === id)!.name
const people = [{ id: "mai", name: "Mai Tran" }, { id: "jonas", name: "Jonas Weber" }, { id: "amara", name: "Amara Obi" }]
const files = ["brief.pdf", "logo.svg"]

export const TryPage = () => <Toaster><Try /></Toaster>

/** Switch pieces on and off, watch a working screen grow beside them and the install command change. Nothing to install yet. */
function Try() {
  const toast = useToast()
  const [on, setOn] = useState(["text-field", "radio-group", "toast"])
  const [name, setName] = useState("Spring launch")
  const [kept, setKept] = useState(files)
  const [saved, setSaved] = useState(false)
  const command = `npx shadcn@latest add ${["button", ...on].map((id) => `@saucer/${id}`).join(" ")}`
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const has = (id: string) => on.includes(id)
  const flip = (id: string) => setOn((now) => pieces.filter((p) => (p === id ? !now.includes(p) : now.includes(p))))

  const say = (title: string) => {
    if (has("toast")) return toast({ title })
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), 1600)
  }
  // Copy the registry command too, because a new project does not know where @saucer is yet. Running it again is harmless.
  const prompt = ask(`build a project settings screen with ${["button", ...on].map((id) => `@saucer/${id}`).join(", ")}.`)
  const copyPrompt = useCopyPrompt()
  const copy = () => navigator.clipboard.writeText(`${register}\n${command}`).then(
    () => toast({ title: "Copied", detail: "Paste it into the terminal of your project." }),
    () => toast({ tone: "error", title: "Not copied", detail: "Select the command and copy it by hand." }),
  )
  const reset = () => { setName("Spring launch"); setKept(files); say("Project deleted") }

  return (
    <>
      <Header current="try" />
      <main>
        {/* The backdrop sits behind and does not wrap the workbench, so open menus are not clipped by the photo frame. */}
        <div className="relative mx-2 mt-2 px-3 pt-10 pb-3 sm:mx-3 sm:mt-3 sm:px-8 sm:pt-12 sm:pb-16">
          <Scenery land="sea" first className="absolute inset-0" />
          <div className="relative flex flex-col items-center gap-3 text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Build a screen right here</h1>
            <p className="max-w-2xl text-lg text-pretty">Turn pieces on and off and use them. Then hand the prompt to your AI.</p>
          </div>
          <div data-bench className="relative mx-auto mt-8 max-w-5xl rounded-tray border bg-muted p-1 text-card-foreground shadow-2 transition duration-600 ease-pop starting:translate-y-10 starting:opacity-0 motion-reduce:transition-none">
      <div className="grid gap-1 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <section aria-label="Pieces" className="rounded-field bg-card p-5 shadow-1 sm:p-6">
          <h2 className="pb-2 font-semibold">Pieces</h2>
          <div className="grid gap-x-4 max-lg:grid-cols-2">{pieces.map((id) => <Checkbox key={id} label={nameOf(id)} checked={has(id)} onCheckedChange={() => flip(id)} />)}</div>
        </section>

        <section aria-label="Your screen" data-part="screen" className="grid min-w-0 grid-cols-1 content-center rounded-field border bg-background p-3 text-foreground sm:p-6 lg:min-h-112">
          <div className="mx-auto w-full max-w-md rounded-tray border bg-muted p-1 shadow-2">
            <div className="rounded-field bg-card p-5 text-card-foreground shadow-1">
              <div className="flex h-10 items-center justify-between gap-4">
                <h3 className="min-w-0 truncate text-xl font-semibold tracking-tight">{name.trim() || "Untitled project"}</h3>
                {has("action-menu") && <span className="-mr-2 transition duration-350 ease-spring starting:scale-50 starting:opacity-0 motion-reduce:transition-none">
                  <ActionMenu label={name.trim() || "Untitled project"} actions={[
                    { id: "copy", name: "Duplicate", icon: <Copy />, onSelect: () => say("Project duplicated") },
                    { id: "archive", name: "Archive", icon: <Archive />, onSelect: () => say("Project archived") },
                    { id: "delete", name: "Delete", icon: <Trash2 />, danger: true, warning: "Its files go with it.", onSelect: reset },
                  ]} />
                </span>}
              </div>
              <Slot open={has("text-field")}><TextField label="Name" value={name} onValueChange={setName} autoComplete="off" /></Slot>
              <Slot open={has("file-chip")}>
                <p className="pb-2 text-sm font-medium">Files</p>
                <div className="flex min-h-9 flex-wrap items-center gap-2">
                  {kept.map((f) => <FileChip key={f} name={f} onRemove={() => setKept(kept.filter((k) => k !== f))} />)}
                  {!kept.length && <Button onClick={() => setKept(files)}>Bring them back</Button>}
                </div>
              </Slot>
              <Slot open={has("select")}><div className="flex items-center justify-between gap-4"><span className="text-sm font-medium">Owner</span><Select label="Owner" options={people} defaultValue="mai" /></div></Slot>
              <Slot open={has("radio-group")}><RadioGroup label="Who can see it" defaultValue="team" options={[{ id: "me", name: "Only me" }, { id: "team", name: "My team" }, { id: "link", name: "Anyone with the link" }]} /></Slot>
              <Slot open={has("switch")}><Switch label="Email me about comments" defaultChecked /></Slot>
            </div>
            <div className="flex justify-end gap-2 p-2">
              {has("dialog") && <Dialog tone="danger" title={`Delete ${name.trim() || "this project"}?`} description="This is a demo, so nothing is really lost." confirmLabel="Delete" cancelLabel="Keep it" onConfirm={reset} trigger={<Button>Delete</Button>} />}
              <Button tone="solid" onClick={() => say("Changes saved")}>{saved ? "Saved" : "Save changes"}</Button>
            </div>
          </div>
        </section>
      </div>
            <div className="flex items-center gap-3 p-2 pl-4 max-sm:flex-col max-sm:items-stretch max-sm:pl-2">
              <pre tabIndex={0} role="region" aria-label="Prompt for your AI" className="h-18 min-w-0 flex-1 overflow-y-auto rounded-lg font-sans text-sm leading-6 whitespace-pre-wrap outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:h-36 max-sm:flex-none max-sm:px-2"><code>{prompt}</code></pre>
              <div className="flex gap-2 max-sm:justify-end"><Button onClick={copy}>Copy command</Button><Button tone="solid" onClick={() => copyPrompt(prompt)}>Copy prompt</Button></div>
            </div>
          </div>
        </div>

        <section className="mx-auto grid w-full max-w-7xl gap-x-12 gap-y-8 px-4 pt-24 sm:px-8 sm:pt-32 lg:grid-cols-[1fr_1.8fr]">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Then in your project</h2>
          <dl className="flex min-w-0 flex-col divide-y border-y">
            <Fact term="What you need">React 19, Tailwind CSS 4 and a project set up with shadcn. Next.js and Vite both work.</Fact>
            <Fact term="What the prompt does">It sends your AI to the Saucer guide, then names the pieces you picked. Works in {tools}. The files are yours to edit.</Fact>
            <Fact term="Prefer to type it">Copy command gives you the install command. It also includes this line, which tells shadcn where Saucer lives.<div className="pt-4 text-foreground"><Snippet code={register} /></div></Fact>
            <Fact term="What else is there">{catalog.length} components, all free, each with examples and code. <a href="/components" className={cn(link, "text-base text-foreground underline underline-offset-4")}>See the components</a></Fact>
          </dl>
        </section>
      </main>
      <Footer />
    </>
  )
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return <div className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[13rem_minmax(0,1fr)]"><dt className="font-medium">{term}</dt><dd className="min-w-0 text-pretty text-muted-foreground">{children}</dd></div>
}

const Slot = ({ open, children }: { open: boolean; children: ReactNode }) => <Reveal open={open}><div className="pt-4">{children}</div></Reveal>
