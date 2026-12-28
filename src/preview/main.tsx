import { StrictMode, useEffect, useState, type ComponentType } from "react"
import { createRoot } from "react-dom/client"
import { cn } from "@/lib/utils"
import { catalog } from "@/site/catalog"
import "./preview.css"

type Any = ComponentType<Record<string, unknown>>
type States = { states: { name: string; props: Record<string, unknown> }[]; Live?: ComponentType<{ component: Any }> }

const parts = import.meta.glob<Record<string, Any>>(["../components/*/*.tsx", "!../components/*/*.states.tsx"], { eager: true })
const stateFiles = import.meta.glob<States>("../components/*/*.states.tsx", { eager: true })

/** Local drafts in src/drafts/<id>: options a.tsx, b.tsx, c.tsx with one shared states.tsx. Git ignores them. */
const draftParts = import.meta.glob<{ default: Any }>("../drafts/*/[abc].tsx", { eager: true })
const draftStates = import.meta.glob<States>("../drafts/*/states.tsx", { eager: true })

/** Whole screens built from the components, to see that they belong together. */
type ScreenFile = { title: string; options: { key: string; name: string }[]; default: ComponentType<{ option: string }> }
const screens = Object.entries(import.meta.glob<ScreenFile>("./screens/*.tsx", { eager: true })).map(([path, file]) => ({ ...file, id: path.split("/").pop()!.replace(".tsx", "") }))

const drafts = Object.entries(draftParts).map(([path, file]) => {
  const [id, option] = path.split("/").slice(-2).map((part) => part.replace(".tsx", ""))
  return { id: `${id}-${option}`, title: `Draft: ${id} ${option.toUpperCase()}`, ...draftStates[`../drafts/${id}/states.tsx`], Component: file.default }
})

const entries = drafts.concat(catalog.map(({ id, name }) => {
  const at = `../components/${id}/${id}`
  const exported = id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())
  return { id, title: name, ...stateFiles[`${at}.states.tsx`], Component: parts[`${at}.tsx`][exported] }
}))

const THEMES = [
  { id: "light", name: "Light" },
  { id: "dark", name: "Dark" },
] as const

function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1))
  useEffect(() => {
    const update = () => setHash(location.hash.slice(1))
    addEventListener("hashchange", update)
    return () => removeEventListener("hashchange", update)
  }, [])
  return hash
}

const pick = "rounded-control px-3 py-2 text-sm font-medium text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"

/** A full-width screen, one theme at a time: #<screen>/<situation>/<light|dark> */
function ScreenPage({ screen }: { screen: (typeof screens)[number] }) {
  const [, key, look] = useHash().split("/")
  const option = screen.options.find((o) => o.key === key) ?? screen.options[0]
  const theme = THEMES.find((t) => t.id === look) ?? THEMES[0]
  const { default: Screen } = screen
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b bg-background px-4 py-3 sm:px-8">
        <a href="#" className="font-semibold text-muted-foreground">All components</a>
        <nav aria-label="Situation" className="flex flex-wrap gap-1">
          {screen.options.map((o) => <a key={o.key} href={`#${screen.id}/${o.key}/${theme.id}`} aria-current={o === option ? "true" : undefined} className={pick}>{o.name}</a>)}
        </nav>
        <nav aria-label="Theme" className="flex gap-1">
          {THEMES.map((t) => <a key={t.id} href={`#${screen.id}/${option.key}/${t.id}`} aria-current={t === theme ? "true" : undefined} className={pick}>{t.name}</a>)}
        </nav>
      </header>
      <main data-theme={theme.id} className={cn("flex-1 bg-background text-foreground", theme.id)}><Screen key={option.key} option={option.key} /></main>
    </div>
  )
}

function Preview() {
  const [id] = useHash().split("/")
  const screen = screens.find((s) => s.id === id)
  if (screen) return <ScreenPage screen={screen} />
  const entry = entries.find((e) => e.id === id) ?? entries[0]
  const { Component, Live, states } = entry

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-b bg-background px-4 py-3 sm:px-8">
        <nav aria-label="Components" className="flex flex-wrap gap-x-6 gap-y-1">
          {screens.map((s) => <a key={s.id} href={`#${s.id}`} className="font-semibold text-foreground">{s.title}</a>)}
          {entries.map((e) => (
            <a key={e.id} href={`#${e.id}`} aria-current={e === entry ? "page" : undefined} className="font-semibold aria-[current=page]:text-foreground text-muted-foreground">
              {e.title}
            </a>
          ))}
        </nav>
      </header>

      <main className="grid lg:min-h-dvh lg:grid-cols-2">
        {THEMES.map((theme) => (
          <section key={theme.id} aria-label={theme.name} data-theme={theme.id} className={cn("relative flex min-w-0 flex-col gap-12 bg-background px-4 py-10 text-foreground sm:px-8", theme.id)}>
            {Live && (
              <Stage name={`${theme.name}, live`}>
                <Live key={entry.id} component={Component} />
              </Stage>
            )}
            {states.map((s) => (
              <Stage key={`${entry.id}-${s.name}`} name={s.name}>
                <Component {...s.props} />
              </Stage>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}

function Stage({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div data-state={name} className="mx-auto flex w-full max-w-2xl flex-col items-stretch gap-3">
      <h2 className="text-sm text-muted-foreground">{name}</h2>
      <div>{children}</div>
    </div>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
