import { ArrowLeft, ArrowRight } from "lucide-react"
import { useEffect, useRef, useState, type ComponentType, type MouseEvent, type ReactNode } from "react"
import { Select } from "@/components/select/select"
import { Toaster } from "@/components/toast/toast"
import { cn } from "@/lib/utils"
import { catalog, type Piece } from "../catalog"
import { Footer, Header, link } from "../chrome"
import { brand, origin, placeOf, register } from "../seo"
import { toTop } from "../smooth"
import { ask, firstAsk, tools } from "../prompts"
import { Example, Prompt, Snippet } from "./code"
import { pages, type Page } from "./pages"

// The code shown on a page is the file that runs, so the two cannot drift apart.
const demos = import.meta.glob<ComponentType>(["./examples/*/*.tsx", "!./examples/start/*"], { eager: true, import: "default" })
const sources = import.meta.glob<string>("./examples/*/*.tsx", { eager: true, query: "?raw", import: "default" })
const source = (path: string) => sources[`./examples/${path}.tsx`].trim()

const groups: { kind: Piece["kind"]; name: string }[] = [{ kind: "action", name: "Actions" }, { kind: "form", name: "Forms" }, { kind: "content", name: "Content" }, { kind: "message", name: "Messages" }]
const open = catalog
const h2 = "text-2xl font-semibold tracking-tight"

const known = (id?: string) => catalog.find((c) => c.id === id)?.id
const pathOf = (id?: string) => placeOf(known(id)).path

/** One real address per component, `/components/<id>`. Moving between docs pages does not reload. */
function usePlace(first?: string) {
  const [place, setPlace] = useState(first)
  const go = (id?: string) => { history.pushState(null, "", pathOf(id)); setPlace(known(id)) }
  useEffect(() => {
    // Old addresses like /components#button still open the right page.
    const old = known(location.hash.slice(1))
    if (old) { history.replaceState(null, "", pathOf(old)); setPlace(old) }
    // Arriving from another page with a section, like the try button: that section only exists once the page has rendered.
    else if (location.hash && !scrollY) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" })
    const back = () => setPlace(known(location.pathname.split("/")[2]))
    addEventListener("popstate", back)
    return () => removeEventListener("popstate", back)
  }, [])
  const follow = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a")
    const inside = a && a.origin === location.origin && /^\/components(\/|$)/.test(a.pathname) && !a.target && !a.hash
    if (!inside || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (a.pathname !== location.pathname) go(a.pathname.split("/")[2])
  }
  return { place, go, follow }
}

export const DocsPage = ({ place }: { place?: string }) => <Toaster><Docs first={place} /></Toaster>

/** A missing or wrong name goes to the getting started page. */
function Docs({ first: opened }: { first?: string }) {
  const { place, go, follow } = usePlace(opened)
  const piece = catalog.find((c) => c.id === place)
  const title = useRef<HTMLHeadingElement>(null)
  const side = useRef<HTMLElement>(null)
  const shown = useRef(piece)
  useEffect(() => {
    document.title = placeOf(piece?.id).title
    // The list is longer than the screen: bring the current item into view without scrolling the page.
    const item = side.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (side.current && item) {
      const [list, box] = [side.current.getBoundingClientRect(), item.getBoundingClientRect()]
      if (box.top < list.top || box.bottom > list.bottom) side.current.scrollTop += box.top - list.top - list.height / 2
    }
    if (shown.current === piece) return
    shown.current = piece
    toTop()
    title.current?.focus({ preventScroll: true })
  }, [piece])

  return (
    <div onClick={follow}>
      <Header current="components" />
      <div className="mx-auto grid w-full max-w-7xl gap-x-16 px-4 sm:px-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav ref={side} aria-label="Components" className="sticky top-16 -ml-3 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain py-10"><List current={piece?.id} /></nav>
        </aside>
        <nav aria-label="Pages" className="-ml-3 pt-6 lg:hidden">
          <Select
            label="Page" value={piece?.id ?? "start"} onValueChange={go}
            options={[{ id: "start", name: "Getting started" }, ...groups.flatMap((g) => catalog.filter((c) => c.kind === g.kind)).map((c) => ({ id: c.id, name: c.name }))]}
          />
        </nav>
        <main key={piece?.id ?? "start"} className="w-full max-w-3xl min-w-0 pt-8 pb-24 transition duration-350 ease-soft starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none lg:pt-12">
          <h1 ref={title} tabIndex={-1} className="text-4xl font-semibold tracking-tight outline-none sm:text-5xl">{piece?.name ?? "Getting started"}</h1>
          {!piece ? <Start /> : <Guide piece={piece} page={pages[piece.id]} />}
        </main>
      </div>
      <Footer />
    </div>
  )
}

const row = "flex min-h-9 items-center justify-between gap-2 rounded-control px-3 text-sm font-medium"

function List({ current }: { current?: string }) {
  const item = cn(row, "text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-accent aria-[current=page]:text-foreground motion-reduce:transition-none")
  return (
    <div className="flex flex-col gap-6">
      <a href="/components" aria-current={current ? undefined : "page"} className={item}>Getting started</a>
      {groups.map((g) => (
        <div key={g.kind} role="group" aria-label={g.name}>
          <p className="px-3 pb-1 text-sm text-muted-foreground">{g.name}</p>
          {catalog.filter((c) => c.kind === g.kind).map((c) => <a key={c.id} href={`/components/${c.id}`} aria-current={c.id === current ? "page" : undefined} className={item}>{c.name}</a>)}
        </div>
      ))}
    </div>
  )
}

const lead = "max-w-prose pt-4 text-lg text-pretty text-muted-foreground"

function Guide({ piece, page }: { piece: Piece; page: Page }) {
  const at = open.indexOf(piece)
  const [main, ...more] = page.examples
  const show = (file: string, title: string) => {
    const Demo = demos[`./examples/${piece.id}/${file}.tsx`]
    return <Example title={title} code={source(`${piece.id}/${file}`)}><Demo /></Example>
  }
  return (
    <>
      <p className={lead}>{page.lead}</p>
      <div className="pt-8">{show(main.file, piece.name)}</div>
      {main.note && <p className="pt-3 text-sm text-pretty text-muted-foreground">{main.note}</p>}

      <Part title="Add it">
        <Prompt text={ask(`add @saucer/${piece.id} and use it on the screen I am working on.`)} />
        <p className="pt-6 pb-3 text-pretty">Or run it yourself.</p>
        <Snippet code={`npx shadcn@latest add @saucer/${piece.id}`} />
        <p className="pt-3 text-sm text-pretty text-muted-foreground">First one in this project? <a href="/components#registry" className="rounded-lg text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Add the registry</a> before you run it. Added Saucer a while ago? <a href="/components#update" className="rounded-lg text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Update its words</a> too.</p>
      </Part>

      {more.length > 0 && (
        <Part title="Examples">
          <div className="flex flex-col gap-10">
            {more.map((e) => (
              <section key={e.file}>
                <h3 className="font-semibold">{e.title}</h3>
                {e.note && <p className="max-w-prose pt-1 text-pretty text-muted-foreground">{e.note}</p>}
                <div className="pt-4">{show(e.file, e.title ?? e.file)}</div>
              </section>
            ))}
          </div>
        </Part>
      )}

      <Part title="When to use it">
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <Points title="Good fit" items={page.use} />
          <Points title="Pick something else when" items={page.avoid} />
        </div>
        {page.good && <div className="pt-8"><Points title="Worth knowing" items={page.good} /></div>}
      </Part>

      {page.keys && (
        <Part title="Keyboard">
          <dl className="divide-y border-y">
            {page.keys.map(([key, what]) => <div key={key + what} className="grid gap-x-6 py-3 sm:grid-cols-[12rem_1fr]"><dt className="font-medium">{key}</dt><dd className="text-muted-foreground">{what}</dd></div>)}
          </dl>
        </Part>
      )}

      <Part title="Props">
        <div className="flex flex-col gap-12">
          {page.props.map((p) => (
            <section key={p.title}>
              <h3 className="font-mono font-medium">{p.title}</h3>
              {p.note && <p className="pt-1 text-pretty text-muted-foreground">{p.note}</p>}
              <dl className="mt-4 divide-y border-y">
                {p.list.map((prop) => (
                  <div key={prop.name} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[12rem_1fr]">
                    <dt className="flex flex-wrap items-baseline gap-x-2 self-start font-mono text-sm leading-6 font-medium">{prop.name}{prop.must && <span className="font-sans font-normal text-muted-foreground">required</span>}</dt>
                    <dd className="min-w-0">
                      <p className="font-mono text-sm leading-6 wrap-break-word text-signal-ink">{prop.type}</p>
                      <p className="pt-0.5 text-pretty">{prop.about}</p>
                      {prop.start && <p className="pt-0.5 text-sm text-muted-foreground">Default <span className="font-mono">{prop.start}</span></p>}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </Part>

      <nav aria-label="More components" className="mt-20 flex justify-between gap-4 border-t pt-6">
        {open[at - 1] ? <a href={`/components/${open[at - 1].id}`} className={cn(link, "flex items-center gap-2")}><ArrowLeft aria-hidden className="size-4" />{open[at - 1].name}</a> : <span />}
        {open[at + 1] && <a href={`/components/${open[at + 1].id}`} className={cn(link, "flex items-center gap-2")}>{open[at + 1].name}<ArrowRight aria-hidden className="size-4" /></a>}
      </nav>
    </>
  )
}

function Part({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-4 pt-16"><h2 className={cn(h2, "pb-5")}>{title}</h2>{children}</section>
}

function Points({ title, items }: { title: string; items: string[] }) {
  return <div><h3 className="font-semibold">{title}</h3><ul className="flex list-disc flex-col gap-2 pt-2 pl-5 text-pretty marker:text-muted-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul></div>
}

function Start() {
  return (
    <>
      <p className={lead}>{brand} is a set of {catalog.length} React components for Tailwind CSS and shadcn. You copy the source into your project and it is yours to change.</p>
      <Part title="What you need"><p className="max-w-prose text-pretty">React 19, Tailwind CSS 4 and a project set up with shadcn. Base UI and Lucide are installed along with the components that use them.</p></Part>
      <Part title="Use it with your AI" id="ai">
        <p className="max-w-prose pb-4 text-pretty">Paste this into {tools}. The guide tells it how to set up, which component to pick and how to keep your own colours.</p>
        <Prompt text={firstAsk} />
        <p className="max-w-prose pt-8 pb-4 text-pretty">To keep the guide in your project, so every new chat knows it, add it as a skill.</p>
        <Snippet code={`npx skills add ${origin}`} />
      </Part>
      <Part title="Or set it up by hand" id="registry">
        <p className="max-w-prose pb-4 text-pretty">Run this once in your project. It tells the shadcn CLI where Saucer lives.</p>
        <Snippet code={register} />
        <p className="max-w-prose pt-8 pb-4 text-pretty">Then add a component. Everything it depends on comes with it.</p>
        <Snippet code="npx shadcn@latest add @saucer/button" />
        <p className="max-w-prose pt-4 text-pretty text-muted-foreground">Files land in components, one folder each, next to the ui folder shadcn uses. In Next.js they are already marked as client components.</p>
      </Part>
      <Part title="Adding more later" id="update">
        <p className="max-w-prose pb-4 text-pretty">All components share one file for their built-in labels, lib/words.tsx, and new components add to it. With an older copy in your project, a new component may not build. Get the latest one, and answer yes when it asks to overwrite.</p>
        <Snippet code="npx shadcn@latest add @saucer/words" />
        <p className="max-w-prose pt-4 text-pretty text-muted-foreground">Changed words inside that file? This replaces them, so copy yours out first. Words you set with WordsProvider, as shown under Words, stay as they are.</p>
      </Part>
      <Part title="Colours and font">
        <p className="max-w-prose pb-4 text-pretty">Components read the colour names shadcn already uses, so they take on your theme. To get the greys and the typeface from this site as well, add the theme.</p>
        <Snippet code="npx shadcn@latest add @saucer/theme" />
        <p className="max-w-prose pt-4 text-pretty text-muted-foreground">For dark mode, put the class dark on any parent element.</p>
      </Part>
      <Part title="Toasts">
        <p className="max-w-prose pb-4 text-pretty">Toast is the only component that needs a provider. Place it once, around your app.</p>
        <Snippet title="Toasts" code={source("start/toaster")} />
      </Part>
      <Part title="Words">
        <p className="max-w-prose pb-4 text-pretty">Built-in labels, such as Cancel and Try again, are in English. Change any of them in one place. A Vietnamese set is included as vi.</p>
        <Snippet title="Words" code={source("start/words")} />
      </Part>
      <Part title="Components">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {catalog.map((c) => {
            const about = pages[c.id].lead.split(". ")[0].replace(/\.?$/, ".")
            const text = <><span className="block font-semibold">{c.name}</span><span className="block pt-0.5 text-pretty text-muted-foreground">{about}</span></>
            return (
              <li key={c.id} className="border-t py-4">
                <a href={`/components/${c.id}`} className="block rounded-lg underline-offset-4 outline-none hover:[&>span:first-child]:underline focus-visible:ring-2 focus-visible:ring-ring">{text}</a>
              </li>
            )
          })}
        </ul>
      </Part>
    </>
  )
}
