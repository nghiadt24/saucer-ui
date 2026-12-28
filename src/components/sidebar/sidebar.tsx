import { Menu, PanelLeftClose } from "lucide-react"
import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Avatar } from "@/components/avatar/avatar"
import { IconButton } from "@/components/icon-button/icon-button"
import { Sheet } from "@/components/sheet/sheet"
import { Tooltip } from "@/components/tooltip/tooltip"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { useMark, useSidebar, type NavGroup, type NavItem, type SidebarProps, type SidebarState } from "./use-sidebar"

export type { NavGroup, NavItem, SidebarProps } from "./use-sidebar"

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
const slot = "grid size-11 shrink-0 place-items-center [&_svg]:size-5"

/** App frame with a two level sidebar. The area rail always stays put, with text under each icon. Pressing an area changes the list next to it. The page only changes when an item is picked. */
export function Sidebar(props: SidebarProps) {
  const { brand, groups, primary, account, children, className } = props
  const words = useWords()
  const nav = useSidebar(props)
  const { root } = nav
  const [looking, setLooking] = useState<string>()
  const [from, setFrom] = useState(nav.current)
  // When the page changes, the list goes back to that page's area.
  if (from !== nav.current) { setFrom(nav.current); setLooking(undefined) }
  const group = groups.find((g) => g.id === looking) ?? nav.group ?? groups[0]
  const pick = (id: string) => {
    if (nav.open && group?.id === id) return nav.setOpen(false)
    setLooking(id)
    nav.setOpen(true)
  }

  // If the list closes while focus is inside, move focus to the area button. Pressing again reopens it.
  const list = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!nav.open && list.current?.contains(document.activeElement)) rail.current?.querySelector<HTMLElement>("[data-here] button")?.focus({ preventScroll: true })
  }, [nav.open])

  return (
    <div ref={root} className={cn("@container flex min-w-0 bg-muted text-foreground", className)}>
      <div className="flex min-w-0 flex-1 flex-col @xl:flex-row">
        <Narrow {...props} nav={nav} />
        <aside className="hidden w-20 shrink-0 flex-col items-center gap-2 p-2 @xl:flex">
          <div className="w-11 shrink-0"><Brand brand={brand} /></div>
          <nav ref={rail} aria-label={brand.name} className="min-h-0 w-full flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
            <Marked look="border bg-card shadow-1">
              <ul className="flex flex-col gap-1">
                {groups.map((g) => (
                  <li key={g.id} data-here={g === group || undefined}>
                    <button type="button" aria-expanded={nav.open && g === group} onClick={() => pick(g.id)} className={cn(focus, "group/link flex h-15 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-control px-1 text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none", g === group ? "font-medium text-foreground" : "hover:bg-accent")}>
                      <span aria-hidden className="transition-transform duration-300 ease-spring group-active/link:scale-85 motion-reduce:transition-none [&_svg]:size-5">{g.icon}</span>
                      <span className="max-w-full truncate">{g.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Marked>
          </nav>
          <div className="w-11"><Account account={account} /></div>
        </aside>
        <div ref={list} inert={!nav.open} className={cn("hidden shrink-0 overflow-clip [overflow-clip-margin:4px] transition-[width,opacity] duration-380 ease-soft @xl:block motion-reduce:transition-none", nav.open ? "w-57" : "w-0 opacity-0 duration-220")}>
          <div className="my-1 mr-1 flex h-[calc(100%-0.5rem)] w-56 flex-col rounded-field bg-card shadow-1">
            <div className="flex h-14 shrink-0 items-center gap-1 pr-2 pl-5">
              <h2 key={group?.id} className="min-w-0 flex-1 truncate font-semibold transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{group?.name}</h2>
              {primary && <Tooltip><IconButton aria-label={primary.name} onClick={primary.onSelect} className="cursor-pointer">{primary.icon}</IconButton></Tooltip>}
              <Tooltip shortcut="⌘B"><IconButton aria-label={words.collapse} onClick={() => nav.setOpen(false)} className="cursor-pointer"><PanelLeftClose aria-hidden /></IconButton></Tooltip>
            </div>
            {group && (
              <nav key={group.id} aria-label={group.name} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 transition duration-350 ease-pop starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none">
                <Marked look="bg-muted"><Rows group={group} nav={nav} /></Marked>
              </nav>
            )}
          </div>
        </div>
        <main className="m-1 min-h-0 min-w-0 flex-1 overflow-y-auto rounded-field bg-card shadow-1 max-@xl:mt-0 @xl:ml-0">{children}</main>
      </div>
    </div>
  )
}

/** Narrow spaces: the top row has the page name, and the menu button slides all areas out in a Sheet. */
function Narrow({ nav, brand, groups, primary, account }: SidebarProps & { nav: SidebarState }) {
  const words = useWords()
  return (
    <div className="shrink-0 @xl:hidden">
      <div className="flex h-14 min-w-0 items-center gap-1 px-2">
        <IconButton aria-label={words.openMenu} onClick={() => nav.setSheet(true)} className="cursor-pointer"><Menu aria-hidden /></IconButton>
        <span className="truncate font-medium">{nav.here?.name}</span>
      </div>
      <Sheet side="left" title={brand.name} media={<span aria-hidden className="grid size-10 shrink-0 place-items-center [&_svg]:size-6">{brand.mark}</span>} open={nav.sheet} onOpenChange={nav.setSheet} foot={<Account account={account} full />}>
        <nav aria-label={brand.name} className="px-2">
          {primary && (
            <button type="button" onClick={() => { primary.onSelect(); nav.setSheet(false) }} className={cn(focus, "flex h-11 w-full cursor-pointer items-center rounded-control border bg-card pr-3 text-sm font-medium shadow-1 transition-[background-color,scale] duration-200 ease-spring hover:bg-accent active:scale-96 motion-reduce:transition-none")}>
              <span aria-hidden className={cn(slot, "-ml-px")}>{primary.icon}</span>
              <span className="truncate">{primary.name}</span>
            </button>
          )}
          <Marked look="bg-muted">
            {groups.map((g) => (
              <section key={g.id} className="pt-2">
                <h2 className="flex h-9 items-center px-3 text-sm font-medium text-muted-foreground"><span className="truncate">{g.name}</span></h2>
                <Rows group={g} nav={nav} />
              </section>
            ))}
          </Marked>
        </nav>
      </Sheet>
    </div>
  )
}

/** One highlight patch shared by the whole list, sliding to the open item. */
function Marked({ look, children }: { look: string; children: ReactNode }) {
  const { box, mark } = useMark()
  return (
    <div ref={box} className="relative isolate">
      <span ref={mark} aria-hidden className={cn("absolute inset-x-0 top-0 -z-1 rounded-control opacity-0 data-ready:transition-[translate,opacity,height] duration-350 ease-pop motion-reduce:transition-none", look)} />
      {children}
    </div>
  )
}

/** The rows of one area, with the skeleton and the empty line. */
function Rows({ group, nav }: { group: NavGroup; nav: SidebarState }) {
  if (group.loading)
    return (
      <div role="status" aria-busy aria-label={group.name}>
        {["w-3/4", "w-1/2", "w-2/3"].map((w, i) => (
          <span key={w} style={{ animationDelay: `${i * 120}ms` } as CSSProperties} className="flex h-10 animate-pulse items-center px-3 motion-reduce:animate-none"><span className={cn("h-3 rounded-lg bg-border", w)} /></span>
        ))}
      </div>
    )
  if (!group.items.length) return <p className="flex min-h-10 items-center px-3 text-sm text-muted-foreground">{group.empty}</p>
  return <ul className="flex flex-col gap-0.5">{group.items.map((i) => <Row key={i.id} item={i} nav={nav} />)}</ul>
}

function Row({ item, nav }: { item: NavItem; nav: SidebarState }) {
  const here = item.id === nav.current
  const Tag = item.href ? "a" : "button"
  return (
    <li data-here={here || undefined} className="group/row relative">
      <Tag
        {...(item.href ? { href: item.href } : { type: "button" as const })}
        aria-current={here ? "page" : undefined}
        onClick={(e: MouseEvent) => nav.go(item.id, e)}
        className={cn(focus, "group/link flex h-10 w-full cursor-pointer items-center rounded-control text-sm text-muted-foreground transition-colors duration-150 select-none group-hover/row:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none pointer-coarse:h-11", !here && "group-hover/row:bg-accent", !item.icon && "pl-3", item.actions ? "pr-3 group-focus-within/row:pr-10 group-hover/row:pr-10 group-has-data-popup-open/row:pr-10 pointer-coarse:pr-10" : "")}
      >
        {item.icon && <span aria-hidden className={cn(slot, "transition-transform duration-300 ease-spring group-active/link:scale-88 motion-reduce:transition-none")}>{item.icon}</span>}
        <span className="min-w-0 flex-1 truncate text-start">{item.name}</span>
        {!!item.count && <span className="shrink-0 px-3 tabular-nums">{item.count}</span>}
      </Tag>
      {item.actions && (
        <span className="absolute inset-y-0 right-0 grid place-items-center opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100">
          <ActionMenu label={item.name} actions={item.actions} />
        </span>
      )}
    </li>
  )
}

const pressable = "cursor-pointer rounded-control transition-colors duration-150 hover:bg-accent data-popup-open:bg-accent motion-reduce:transition-none"

/** The app mark. If there is something to switch, pressing it opens a menu. */
function Brand({ brand }: { brand: SidebarProps["brand"] }) {
  const words = useWords()
  const mark = "grid size-11 place-items-center [&>svg]:size-6"
  if (!brand.actions) return <span role="img" aria-label={brand.name} className={mark}>{brand.mark}</span>
  return (
    <ActionMenu
      label={brand.name}
      actions={brand.actions}
      trigger={
        <button type="button" aria-label={words.actionsFor(brand.name)} className={cn(focus, pressable, mark)}>
          {brand.mark}
        </button>
      }
    />
  )
}

function Account({ account, full }: { account: SidebarProps["account"]; full?: boolean }) {
  const words = useWords()
  return (
    <ActionMenu
      label={account.name}
      actions={account.actions}
      trigger={
        <button type="button" aria-label={words.actionsFor(account.name)} className={cn(focus, pressable, "flex h-12 w-full min-w-0 items-center overflow-clip text-sm")}>
          <span className={slot}><Avatar name={account.name} src={account.src} /></span>
          {full && (
            <span className="min-w-0 flex-1 truncate pr-3 pl-1 text-start leading-tight">
              <span className="block truncate font-medium">{account.name}</span>
              {account.note && <span className="block truncate text-muted-foreground">{account.note}</span>}
            </span>
          )}
        </button>
      }
    />
  )
}
