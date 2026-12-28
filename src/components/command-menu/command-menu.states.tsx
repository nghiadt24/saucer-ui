import { CreditCard, FileText, House, ImagePlus, LogOut, Moon, Package, Palette, Search, Sun, SunMoon, UserPlus, Users } from "lucide-react"
import { useEffect, useState, type ComponentType } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { Dialog } from "@/components/dialog/dialog"
import bottles from "@/site/photos/bottles.webp"
import cups from "@/site/photos/cups.webp"
import room from "@/site/photos/room.webp"
import type { CommandGroup, CommandMenuProps } from "./command-menu"

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

function store(say: (text: string) => void, invite = () => {}): CommandGroup[] {
  let tries = 0
  const person = (id: string, name: string, note: string) => ({ id, name, note, icon: <Avatar name={name} />, onSelect: () => say(`Opened the profile of ${name}`) })
  const thing = (id: string, name: string, image: string) => ({ id, name, icon: <img src={image} alt="" />, note: "On sale in the shop", onSelect: () => say(`Opened ${name}`) })
  return [
    { id: "do", name: "Quick actions", icon: <Package />, items: [
      { id: "new-order", name: "Create order", icon: <Package />, shortcut: "⌘N", note: "Start empty, pick a customer later", keywords: "add sale", onSelect: () => say("Opened an empty order") },
      { id: "new-image", name: "Create product photo", icon: <ImagePlus />, shortcut: "⌘I", note: "Describe it or add a sample", keywords: "ai draw picture", onSelect: () => say("Opened the image maker") },
      { id: "invoice", name: "Send Đà Nẵng invoices", icon: <FileText />, note: "18 customers will get an email", keywords: "bill email", onSelect: async () => { await pause(900); if (!tries++) throw new Error(); say("Sent 18 invoices") } },
    ] },
    { id: "people", name: "Customers", icon: <Users />, items: [person("ava", "Ava Thompson", "Regular since 2023"), person("ben", "Ben Carter", "Last bought yesterday")] },
    { id: "things", name: "Products", icon: <Package />, items: [thing("cups", "Colourful stoneware cups", cups), thing("bottles", "Tea leaf face wash", bottles), thing("room", "Oak wood chair", room)] },
    { id: "go", name: "Go to", icon: <House />, items: [
      { id: "home", name: "Overview", icon: <House />, note: "Sales and tasks for today", onSelect: () => say("Went to Overview") },
      { id: "billing", name: "Plan and billing", icon: <CreditCard />, note: "Change card, see old invoices", keywords: "billing money card", onSelect: () => say("Went to Plan and billing") },
      { id: "invite", name: "Invite people to the team", icon: <UserPlus />, note: "2 seats left on this plan", onSelect: invite },
    ] },
    { id: "set", name: "Settings", icon: <Palette />, items: [
      { id: "theme", name: "Change appearance", icon: <Palette />, note: "Light, dark or match the device", items: [
        { id: "light", name: "Light", icon: <Sun />, onSelect: () => say("Switched to light") },
        { id: "dark", name: "Dark", icon: <Moon />, keywords: "night mode", onSelect: () => say("Switched to dark") },
        { id: "auto", name: "Match device", icon: <SunMoon />, onSelect: () => say("Now matching the device") },
      ] },
      { id: "out", name: "Sign out", icon: <LogOut />, danger: true, note: "Your drafts are kept", onSelect: () => say("Signed out") },
    ] },
  ]
}

const quiet = store(() => {})
export const states: { name: string; props: CommandMenuProps }[] = [
  { name: "Shop", props: { inline: true, label: "Command menu", groups: quiet } },
  { name: "Documents only", props: { inline: true, label: "Search documents", placeholder: "Search in documents", groups: [{ id: "recent", name: "Recently opened", icon: <FileText />, items: ["Spring launch plan", "Meeting notes, 22 December", "Price list for resellers in the Northern and Western regions, 2027"].map((name, i) => ({ id: `d${i}`, name, icon: <FileText />, note: ["Ava edited 5 minutes ago", "Written by Ben", "Not shared with anyone"][i] })) }] } },
]

const nothing = { query: "", items: [] }

/** Stands in for a server: type "ord" and orders arrive half a second later. */
function useOrders(query: string) {
  const [found, setFound] = useState<{ query: string; items: CommandGroup["items"] }>(nothing)
  const wanted = query.trim().length > 1 ? query : ""
  useEffect(() => {
    // An empty field forgets old results, so the next opening does not show them.
    if (!wanted) return setFound(nothing)
    // More typing drops the old request, so a late answer cannot cover the new one.
    const timer = setTimeout(() => setFound({ query: wanted, items: /ord/i.test(wanted) ? [1042, 1039].map((n) => ({ id: `o${n}`, name: `Order ${n}`, icon: <Package /> })) : [] }), 500)
    return () => clearTimeout(timer)
  }, [wanted])
  return { loading: !!wanted && found.query !== wanted, items: wanted ? found.items : [] }
}

export function Live({ component: CommandMenu }: { component: ComponentType<CommandMenuProps> }) {
  const [said, setSaid] = useState("No command run yet")
  const [inviting, setInviting] = useState(false)
  const [query, setQuery] = useState("")
  const [groups] = useState(() => store(setSaid, () => setInviting(true)))
  const orders = useOrders(query)
  return (
    <div className="flex flex-wrap items-center gap-4">
      <CommandMenu label="Command menu" groups={[...groups, { id: "orders", name: "Orders", remote: true, items: orders.items }]} loading={orders.loading} onQueryChange={setQuery} trigger={<Button><Search aria-hidden className="size-4" />Search or run a command<kbd className="-mr-1.5 rounded-lg bg-muted px-1.5 font-sans text-xs text-muted-foreground pointer-coarse:hidden">⌘K</kbd></Button>} />
      <p role="status" className="text-sm text-muted-foreground">{said}</p>
      <Dialog title="Invite people to the team" description="They will get an invite by email." confirmLabel="Send invite" open={inviting} onOpenChange={setInviting}><input aria-label="Email address" className="h-10 w-full rounded-control border bg-muted px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring" /></Dialog>
    </div>
  )
}
