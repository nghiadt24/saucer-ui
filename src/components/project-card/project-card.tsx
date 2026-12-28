import { ImageOff } from "lucide-react"
import { useState, type ReactNode } from "react"
import { ActionMenu, type MenuAction } from "@/components/action-menu/action-menu"
import { Film, Page, Picture } from "@/lib/pictures"
import { cn } from "@/lib/utils"

export type ProjectCardProps = {
  name: string
  /** One short detail, such as when it was last edited. */
  note?: string
  /** Cover images, most important first. stack uses the first three, single uses one. With none, a drawing is shown. */
  covers?: string[]
  actions: MenuAction[]
  /** With `href` the card is a real link that can open in a new tab. */
  href?: string
  onOpen?: () => void
  /** stack: up to three overlapping images. single: one large image, with the name in the tray. */
  variant?: "stack" | "single"
}

/** Drawing for a project without images. Same family as the empty state, but paler so it doesn't outshine real covers. */
const drawings = [<Picture className="opacity-70" />, <Page className="opacity-70" />, <Film className="opacity-70" />]

/** Fades in once loaded. With no image it shows a drawing, and a broken image shows an icon on a pale background. */
function Cover({ src, drawing, className }: { src?: string; drawing?: ReactNode; className?: string }) {
  const [state, setState] = useState<{ src?: string; result?: "ready" | "broken" }>({ src })
  if (state.src !== src) setState({ src })
  const broken = state.result === "broken"
  return (
    <span className="relative grid size-full place-items-center overflow-clip">
      {!src && <span aria-hidden className={cn("size-full transition duration-500 ease-soft motion-reduce:transition-none", className)}>{drawing}</span>}
      {src && broken && <span aria-hidden className="grid size-full place-items-center bg-accent text-muted-foreground"><ImageOff className="size-7" /></span>}
      {src && !broken && (
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          ref={(el) => {
            if (el?.complete && el.naturalWidth && state.result !== "ready") setState({ src, result: "ready" })
          }}
          onLoad={() => setState({ src, result: "ready" })}
          onError={() => setState({ src, result: "broken" })}
          className={cn("absolute inset-0 size-full object-cover transition duration-500 ease-soft motion-reduce:transition-none", state.result !== "ready" && "scale-105 opacity-0", className)}
        />
      )}
    </span>
  )
}

/** The name is the open button, and its hit area covers the whole card. The menu button sits above it. */
function OpenName({ name, href, onOpen }: Pick<ProjectCardProps, "name" | "href" | "onOpen">) {
  const look = "block w-full truncate text-left font-semibold outline-none after:absolute after:inset-0 after:rounded-tray after:cursor-pointer focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
  return href ? <a data-open href={href} onClick={onOpen} className={look}>{name}</a> : <button data-open type="button" onClick={onOpen} className={look}>{name}</button>
}

function CardMenu({ name, actions }: Pick<ProjectCardProps, "name" | "actions">) {
  return <span className="relative z-10 shrink-0"><ActionMenu label={name} actions={actions} /></span>
}

/** Pressing the card sinks all of it. Pressing the menu button doesn't. */
const sink = "group/card relative isolate min-w-0 transition-[scale] duration-340 ease-spring has-[[data-open]:active]:scale-97 has-[[data-open]:active]:duration-90 motion-reduce:transition-none motion-reduce:has-[[data-open]:active]:scale-100"

const move = "absolute inset-x-[11%] bottom-[-8%] aspect-4/3 origin-bottom overflow-clip rounded-control border-2 border-card bg-card shadow-2 transition duration-400 ease-pop motion-reduce:transition-none"
const sheet = [
  "group-hover/card:-translate-y-3 group-has-focus-visible/card:-translate-y-3 group-has-data-popup-open/card:-translate-y-3",
  "-rotate-4 group-hover/card:-translate-x-3 group-hover/card:-rotate-8 group-has-focus-visible/card:-translate-x-3 group-has-focus-visible/card:-rotate-8 group-has-data-popup-open/card:-translate-x-3 group-has-data-popup-open/card:-rotate-8",
  "rotate-4 group-hover/card:translate-x-3 group-hover/card:rotate-8 group-has-focus-visible/card:translate-x-3 group-has-focus-visible/card:rotate-8 group-has-data-popup-open/card:translate-x-3 group-has-data-popup-open/card:rotate-8",
]

/** Papers in a tray: the sheet with the name covers the bottom of the images. Hover fans the images out. */
export function ProjectCard({ variant = "stack", covers = [], ...rest }: ProjectCardProps) {
  if (variant === "single") return <SingleCard covers={covers} {...rest} />
  const shown = covers.length ? covers.slice(0, 3) : drawings.map(() => undefined)
  return (
    <article className={cn(sink, "rounded-tray border bg-muted p-1")}>
      <div className="absolute inset-0 -z-10 overflow-clip rounded-tray">
        <div className="relative m-1 aspect-3/2">
          {shown.map((src, i) => (
            <div key={i} className={cn(move, sheet[i])} style={{ zIndex: -i }}><Cover src={src} drawing={drawings[i]} /></div>
          ))}
        </div>
      </div>
      <div className="aspect-3/2" />
      <Label {...rest} className="rounded-field bg-card py-2 pr-2 pl-4 text-card-foreground shadow-1" />
    </article>
  )
}

/** Hover zooms the image a little inside its frame. The frame stays put in the tray. */
function SingleCard({ covers = [], ...rest }: ProjectCardProps) {
  return (
    <article className={cn(sink, "rounded-tray border bg-muted p-1")}>
      <div className="aspect-4/3 overflow-clip rounded-field bg-card shadow-1">
        <Cover src={covers[0]} drawing={drawings[0]} className="group-hover/card:scale-108 group-has-focus-visible/card:scale-108 group-has-data-popup-open/card:scale-108" />
      </div>
      <Label {...rest} className="pt-2 pb-1 pl-3" />
    </article>
  )
}

function Label({ name, note, actions, href, onOpen, className }: Omit<ProjectCardProps, "covers" | "variant"> & { className: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="min-w-0 flex-1">
        <OpenName name={name} href={href} onOpen={onOpen} />
        {note && <p className="truncate text-sm text-muted-foreground">{note}</p>}
      </div>
      <CardMenu name={name} actions={actions} />
    </div>
  )
}
