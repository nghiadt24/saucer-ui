import { useState } from "react"
import { cn } from "@/lib/utils"
import { catalog } from "./catalog"
import { link } from "./chrome"
import { Scenery, type Land } from "./scenery"
import { screens, type Screen } from "./screens"

/** The pieces this screen is made of. Click one to open its docs. */
function Uses({ screen }: { screen: Screen }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <span>Made with</span>
      {screen.uses.map((id) => <a key={id} href={`/components/${id}`} className={cn(link, "text-foreground underline-offset-4 hover:underline")}>{catalog.find((p) => p.id === id)!.name}</a>)}
    </p>
  )
}
const move = "transition duration-450 ease-pop motion-reduce:transition-none"

/** A working app built from the kit. Its own sidebar switches screens and the scenery changes with it.
 * The four screens are stacked in one spot, so switching never shifts the page and your work is still there when you come back. */
export function App({ heading }: { heading: string }) {
  const [{ at, before }, setAt] = useState<{ at: Screen; before?: Land }>({ at: screens[0] })
  return (
    <div>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 pb-12 text-center">
        <h2 className={heading}>Four screens, one set of parts</h2>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">This app works. Send a message, invite someone, change a setting.</p>
      </div>
      <div className="relative mx-2 px-2 py-4 sm:mx-3 sm:px-8 sm:py-16">
        <Scenery land={at.land} before={before} className="absolute inset-0" />
        <div data-stage className="relative mx-auto max-w-6xl"><div data-part="app" className="rounded-bar border bg-muted p-1.5 text-card-foreground shadow-2">
          <div className="grid gap-1.5 lg:grid-cols-[13rem_minmax(0,1fr)]">
            <nav aria-label="Screens" className="flex flex-col lg:p-2">
              <p className="px-3 pt-2 pb-4 font-semibold tracking-tight max-lg:hidden">North Studio</p>
              <ul className="grid grid-cols-4 gap-1 lg:grid-cols-1">
                {screens.map((s) => (
                  <li key={s.id}><button type="button" aria-current={s === at ? "true" : undefined} onClick={() => setAt((now) => ({ at: s, before: now.at.land }))}
                    className="flex w-full cursor-pointer flex-col items-center gap-x-3 gap-y-1 rounded-control border border-transparent px-1 py-2 text-sm font-medium text-muted-foreground outline-none transition duration-300 ease-spring hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-96 aria-current:border-border aria-current:bg-card aria-current:text-foreground aria-current:shadow-1 motion-reduce:transition-none sm:flex-row sm:justify-center lg:justify-start lg:px-3 lg:text-base">
                    <s.icon aria-hidden className="size-5" />{s.name}</button></li>
                ))}
              </ul>
            </nav>
            <div className="grid min-w-0 rounded-tray bg-card shadow-1 *:[grid-area:1/1] lg:h-152">
              {screens.map((s) => <section key={s.id} aria-label={s.name} inert={s !== at} className={cn("min-h-0 min-w-0 overflow-clip rounded-tray", move, s === at ? "delay-75" : "invisible translate-y-4 scale-98 opacity-0 duration-150")}>{s.view}</section>)}
            </div>
          </div>
          <div className="px-3 pt-2.5 pb-1.5 lg:pl-57"><Uses screen={at} /></div>
        </div></div>
      </div>
    </div>
  )
}
