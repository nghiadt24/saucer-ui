import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { home, link, Look } from "./chrome"
import { demos } from "./demos"

/** Thin bar above every finished screen: back to the site, the other screens, light and dark. */
export function DemoBar({ current }: { current: string }) {
  return (
    <header className="relative z-10 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:gap-6 sm:px-8">
        <a href={home} aria-label="Back to Saucer" className={cn(link, "flex h-10 shrink-0 items-center gap-2")}><ArrowLeft aria-hidden className="size-4" /><span className="max-sm:hidden">Back to Saucer</span></a>
        {/* On a phone the names do not all fit, so start at the current one. */}
        <nav aria-label="Finished screens" ref={(nav) => { const here = nav?.querySelector<HTMLElement>("[aria-current]"); if (nav && here) nav.scrollLeft = here.offsetLeft - nav.offsetLeft - (nav.clientWidth - here.offsetWidth) / 2 }} className="flex min-w-0 flex-1 gap-4 overflow-x-auto sm:gap-6">
          {demos.map((d) => <a key={d.path} href={d.path} aria-current={current === d.path ? "page" : undefined} className={cn(link, "py-2.5 whitespace-nowrap first:ml-auto last:mr-auto aria-[current=page]:text-foreground")}>{d.short}</a>)}
        </nav>
        <Look />
      </div>
    </header>
  )
}
