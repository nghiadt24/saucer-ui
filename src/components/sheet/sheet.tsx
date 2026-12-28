import { Drawer as Base } from "@base-ui/react/drawer"
import { X } from "lucide-react"
import { useRef, useState, type ReactElement, type ReactNode } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type SheetProps = {
  title: string
  /** One line, right under the name. */
  description?: string
  /** An image of the open thing, shown large at the top. Scrolling past shrinks it next to the name. */
  cover?: string
  /** A 40px slot next to the name when there is no large image: an Avatar, an app mark. */
  media?: ReactNode
  /** The `SheetSection` items. Only this part scrolls. */
  children: ReactNode
  /** On the tray, below the sheet: save button, total price. Do not add a close button, since there is already an X. */
  foot?: ReactNode
  /** The screen edge it slides out from. bottom suits phones. */
  side?: "left" | "right" | "bottom"
  /** The button that opens it. */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export type SheetSectionProps = {
  title?: string
  /** A small button for this group, such as an edit button. */
  action?: ReactNode
  children: ReactNode
}

const sides = {
  left: { swipe: "left", place: "justify-start", popup: "h-fit max-h-full max-w-80 data-starting-style:-translate-x-[calc(100%+1rem)] data-ending-style:-translate-x-[calc(100%+1rem)]" },
  right: { swipe: "right", place: "justify-end", popup: "h-fit max-h-full max-w-md data-starting-style:translate-x-[calc(100%+1rem)] data-ending-style:translate-x-[calc(100%+1rem)]" },
  bottom: { swipe: "down", place: "items-end justify-center", popup: "max-h-[88%] max-w-lg data-starting-style:translate-y-[calc(100%+1rem)] data-ending-style:translate-y-[calc(100%+1rem)]" },
} as const

/** Slides out from a screen edge, only as tall as its content, and swipes back to that edge to close. The page behind stays visible. */
export function Sheet({ side = "right", trigger, open, onOpenChange, ...inside }: SheetProps) {
  const [container, findContainer] = useThemeContainer()
  const look = sides[side]
  return (
    <Base.Root open={open} onOpenChange={onOpenChange} swipeDirection={look.swipe}>
      <span hidden ref={findContainer} />
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal container={container}>
        <Base.Backdrop className="fixed inset-0 z-50 bg-scrim opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-soft data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none" />
        <Base.Viewport className={cn("fixed inset-0 z-50 flex p-2", look.place)}>
          <Base.Popup
            className={cn(
              "flex min-h-0 w-full flex-col rounded-tray border bg-muted p-1 text-base text-card-foreground shadow-2 outline-none transition-[translate,transform] duration-420 ease-pop data-ending-style:duration-220 data-ending-style:ease-soft data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none",
              "[transform:translate(var(--drawer-swipe-movement-x,0),var(--drawer-swipe-movement-y,0))]",
              look.popup,
            )}
          >
            <Inside {...inside} />
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}

/** Split out so the image is large again each time it opens. */
function Inside({ title, description, cover, media, children, foot }: Omit<SheetProps, "side" | "trigger" | "open" | "onOpenChange">) {
  const words = useWords()
  const photo = useRef<HTMLImageElement>(null)
  const [away, setAway] = useState(false)
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col rounded-field bg-card shadow-1">
        <div className="flex shrink-0 items-center gap-3 p-2 pl-3">
          {cover ? (
            <span aria-hidden className={cn("shrink-0 transition-[width,margin] duration-350 ease-pop motion-reduce:transition-none", away ? "w-10" : "-mr-1 w-0")}>
              <img src={cover} alt="" className={cn("size-10 max-w-none rounded-control object-cover transition duration-350 ease-pop motion-reduce:transition-none", !away && "translate-y-5 scale-50 opacity-0")} />
            </span>
          ) : media}
          <div className={cn("min-w-0 flex-1 py-1", !cover && !media && "pl-2")}>
            <Base.Title className="truncate text-lg/6 font-semibold">{title}</Base.Title>
            {description && <Base.Description className="truncate text-sm text-muted-foreground">{description}</Base.Description>}
          </div>
          <Base.Close render={<IconButton aria-label={words.close} className="cursor-pointer self-start"><X aria-hidden /></IconButton>} />
        </div>
        <Base.Content
          onScroll={(e) => photo.current && setAway(e.currentTarget.scrollTop > photo.current.offsetHeight * 0.7)}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-b-field pb-2 *:transition *:duration-420 *:ease-pop *:nth-1:delay-60 *:nth-2:delay-120 *:nth-3:delay-180 *:nth-4:delay-240 *:starting:translate-y-6 *:starting:opacity-0 motion-reduce:*:transition-none"
        >
          {cover && <img ref={photo} src={cover} alt="" className="mx-2 block aspect-16/10 w-[calc(100%-1rem)] rounded-control object-cover" />}
          {children}
        </Base.Content>
      </div>
      {foot && <div className="shrink-0 p-1 pt-2">{foot}</div>}
    </>
  )
}

/** One group of information on the sheet. */
export function SheetSection({ title, action, children }: SheetSectionProps) {
  return (
    <section className="px-5 py-3">
      {title && (
        <div className="flex min-h-10 items-center justify-between gap-2">
          <h3 className="font-medium">{title}</h3>
          {action && <span className="-mr-2">{action}</span>}
        </div>
      )}
      {children}
    </section>
  )
}
