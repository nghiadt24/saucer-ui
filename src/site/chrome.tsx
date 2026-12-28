import { Moon, Star, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { catalog } from "./catalog"
import { demos } from "./demos"
import { useStars } from "./stars"
import { repo, shown, sponsor } from "./support"

/** Shared style for the text links in the header and footer. */
export const link = "rounded-lg text-sm font-medium text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"

/** Online the home page sits at the root. Locally the root is the preview page. */
export const home = import.meta.env.MODE === "site" ? "/" : "/home.html"

const places = [["components", "/components", "Components"], ["theming", "/theming", "Theming"]] as const

/** The most prominent button on every page invites you to try the kit in the browser. On that page it steps back, leaving the spotlight to the copy button. */
export const trial = { href: "/try", name: "Try it free" }

/** Header shared by every Saucer page. A phone only has room for Components and the try button, the rest is in the footer. */
export function Header({ current }: { current?: (typeof places)[number][0] | "try" }) {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-8">
        <a href={`${home}#top`} className="mr-auto flex items-center gap-2 rounded-lg text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"><Mark /><span className="max-sm:sr-only">Saucer</span></a>
        <nav aria-label="Site" className="flex items-center gap-4 sm:gap-6">
          {places.map(([id, href, name]) => <a key={id} href={href} aria-current={current === id ? "page" : undefined} className={cn(link, "py-2 whitespace-nowrap aria-[current=page]:text-foreground", id !== "components" && "max-sm:hidden")}>{name}</a>)}
          {shown(repo) && <Source />}
        </nav>
        <Look />
        <a href={trial.href} aria-current={current === "try" ? "page" : undefined} className={cn(press, "inline-flex h-10 shrink-0 items-center rounded-control border border-transparent bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground outline-none hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-[current=page]:border-border aria-[current=page]:bg-card aria-[current=page]:text-card-foreground")}>{trial.name}</a>
      </div>
    </header>
  )
}

/** The way to the source, with the star count once GitHub answers. */
function Source() {
  const stars = useStars()
  return (
    <a href={repo.href} aria-label={stars && `GitHub, ${stars.said}`} className={cn(link, "flex items-center gap-2 py-2 max-sm:hidden")}>
      GitHub
      {stars && <span className="flex items-center gap-1 tabular-nums transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"><Star aria-hidden className="size-4 fill-current" />{stars.text}</span>}
    </a>
  )
}

const ways: { name: string; links: (readonly [string, string])[] }[] = [
  { name: "Explore", links: [["/try", "Try it free"], ["/theming", "Theming"], ...demos.map((d) => [d.path, d.name] as const)] },
  { name: "Components", links: [...["button", "dialog", "select", "text-field"].map((id) => [`/components/${id}`, catalog.find((c) => c.id === id)!.name] as const), ["/components", "All components"]] },
  { name: "Your AI", links: [["/components#ai", "Get the prompt"], ["/skill.md", "The guide it reads"], ["/llms.txt", "llms.txt"]] },
  { name: "Open source", links: [...(shown(repo) ? [[repo.href, "GitHub"], [`${repo.href}/issues`, "Report a problem"]] as const : []), ["/license.txt", "MIT license"], ...(shown(sponsor) ? [[sponsor.href, "Sponsor"]] as const : [])] },
]

/** The footer is a block from the kit: a sheet with the sections and the copyright on the tray edge. */
export function FooterCard() {
  return (
    <div className="rounded-tray border bg-muted p-1 shadow-1">
      <div className="grid gap-x-12 gap-y-12 rounded-field bg-card p-6 text-card-foreground shadow-1 sm:p-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Mark />Saucer</p>
          <p className="max-w-xs pt-3 text-pretty text-muted-foreground">React components for Tailwind and shadcn, drawn as one set.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          {ways.map((way) => (
            <nav key={way.name} aria-label={`${way.name} links`}>
              <p className="pb-2 text-sm font-semibold">{way.name}</p>
              <ul>{way.links.map(([href, name]) => <li key={href}><a href={href} className={cn(link, "inline-block py-1.5 font-normal")}>{name}</a></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-6 py-3 text-sm text-muted-foreground sm:px-10">
        <p>© 2026 Saucer UI</p>
        <p>Free and open source, MIT licensed</p>
      </div>
    </div>
  )
}

export const Footer = () => <footer className="px-2 pt-24 pb-2 sm:px-3 sm:pt-32 sm:pb-3"><FooterCard /></footer>

const watch = (update: () => void) => {
  const seen = new MutationObserver(update)
  seen.observe(document.documentElement, { attributeFilter: ["class"] })
  return () => seen.disconnect()
}

/** Switch the whole page between light and dark and remember it for next time. */
export function Look() {
  const dark = useSyncExternalStore(watch, () => document.documentElement.classList.contains("dark"), () => false)
  const flip = () => {
    document.documentElement.classList.toggle("dark", !dark)
    localStorage.setItem("saucer-look", dark ? "light" : "dark")
  }
  return (
    <IconButton aria-label={dark ? "Use light theme" : "Use dark theme"} onClick={flip} className="cursor-pointer">
      <span key={String(dark)} className="transition duration-350 ease-spring starting:scale-50 starting:-rotate-90 starting:opacity-0 motion-reduce:transition-none">{dark ? <Sun aria-hidden /> : <Moon aria-hidden />}</span>
    </IconButton>
  )
}

/** A cup and saucer seen from above. */
export function Mark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-none stroke-foreground">
      <circle cx="12" cy="12" r="10.5" strokeWidth="1.5" className="fill-muted" />
      <path d="m15.500 8.500 2.200-2.200" strokeWidth="3" strokeLinecap="round" />
      <circle cx="12" cy="12" r="5" className="fill-foreground" stroke="none" />
    </svg>
  )
}
