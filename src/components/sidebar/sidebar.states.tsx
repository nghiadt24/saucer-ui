import { Bell, ChartNoAxesColumn, CreditCard, FileText, History, Image, Inbox, Library, LogOut, MessageCircle, Pencil, Plus, Settings, SquarePen, Trash2, UserRound, Users } from "lucide-react"
import { useState, type ComponentType } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { TextField } from "@/components/text-field/text-field"
import { covers as c } from "@/preview/covers"
import { Sheet, SheetSection } from "@/components/sheet/sheet"
import type { NavGroup, SidebarProps } from "./use-sidebar"

const nothing = () => {}
const mark = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" /></svg>
const account: SidebarProps["account"] = {
  name: "Ava Thompson", note: "Team plan",
  actions: [
    { id: "me", name: "My profile", icon: <UserRound />, onSelect: nothing },
    { id: "bill", name: "Plan and invoices", icon: <CreditCard />, onSelect: nothing },
    { id: "out", name: "Sign out", icon: <LogOut />, onSelect: nothing },
  ],
}
const shop: NavGroup[] = [
  { id: "work", name: "Work", icon: <Inbox />, items: [
    { id: "inbox", name: "Inbox", icon: <Inbox />, count: 12 },
    { id: "customers", name: "Customers", icon: <Users /> },
    { id: "invoices", name: "Invoices", icon: <FileText />, count: 3 },
    { id: "reports", name: "Reports", icon: <ChartNoAxesColumn /> },
  ] },
  { id: "setup", name: "Settings", icon: <Settings />, items: [
    { id: "general", name: "General", icon: <Settings /> },
    { id: "alerts", name: "Notifications", icon: <Bell /> },
    { id: "billing", name: "Plan and billing", icon: <CreditCard /> },
  ] },
]
const frame = "h-150 overflow-clip rounded-tray border"
const store: Omit<SidebarProps, "children"> = {
  brand: { name: "Cloud Shop", mark, actions: [
    { id: "a", name: "Cloud Shop", icon: <Image />, onSelect: nothing },
    { id: "b", name: "Riverbend Pottery", icon: <Image />, onSelect: nothing },
    { id: "new", name: "Add a shop", icon: <Plus />, onSelect: nothing },
  ] },
  groups: shop, account, className: frame,
  primary: { name: "Add a customer", icon: <Plus />, onSelect: nothing },
}

function Customer() {
  return (
    <div className="flex flex-col items-start gap-4 p-5">
      <h1 className="text-xl font-semibold">Ben Carter</h1>
      <p className="max-w-prose text-pretty text-muted-foreground">A customer since March, 14 purchases so far. The latest was a set of blue glazed bowls.</p>
      <Sheet
        title="Edit customer"
        description="ben@example.com"
        media={<Avatar name="Ben Carter" size="medium" />}
        trigger={<Button><Pencil aria-hidden className="size-4.5" />Edit details</Button>}
        foot={<div className="flex justify-end"><Button tone="solid">Save</Button></div>}
      >
        <SheetSection><div className="flex flex-col gap-4">
          <TextField label="Name" defaultValue="Ben Carter" />
          <TextField label="Email" defaultValue="ben@example.com" />
          <TextField label="Notes" optional multiline defaultValue="Likes blue glaze, deliver in the afternoon." />
        </div></SheetSection>
      </Sheet>
      <img src={c.bottles} alt="" className="w-full max-w-sm rounded-control" />
    </div>
  )
}

const talks = ["Write the year-end meeting invite", "Names for a coffee shop in Portland", "Summarize a 24 page lease and list the terms to ask about again", "Fix a spreadsheet error"]
const rowActions = [
  { id: "name", name: "Rename", icon: <Pencil />, onSelect: nothing },
  { id: "del", name: "Delete", icon: <Trash2 />, danger: true, warning: "The whole chat will be lost.", onSelect: nothing },
]
const chat = (history: Partial<NavGroup>): Omit<SidebarProps, "children"> => ({
  brand: { name: "Assistant", mark }, account, className: frame,
  primary: { name: "New chat", icon: <SquarePen />, onSelect: nothing },
  groups: [
    { id: "make", name: "Explore", icon: <Library />, items: [{ id: "lib", name: "Library", icon: <Library /> }, { id: "img", name: "Make images", icon: <Image /> }] },
    { id: "talks", name: "Recent", icon: <History />, items: talks.map((name, i) => ({ id: `t${i}`, name, actions: rowActions })), ...history },
  ],
})
const Talk = () => (
  <div className="flex flex-col gap-4 p-5">
    <p className="ml-auto max-w-[80%] rounded-field bg-muted px-4 py-2">Suggest a few cozy names that are easy to remember.</p>
    <p className="max-w-prose text-pretty">You could try Pine Porch, Mist House or Hill Corner. All three hint at Portland without naming the city.</p>
  </div>
)

export const states = [
  { name: "AI chat app with history", props: { ...chat({}), defaultCurrent: "t1", children: <Talk /> } },
  { name: "Collapsed", props: { ...chat({}), defaultCurrent: "t1", defaultOpen: false, children: <Talk /> } },
  { name: "History loading", props: { ...chat({ items: [], loading: true }), defaultCurrent: "talks", children: <Talk /> } },
  { name: "No chats yet", props: { ...chat({ items: [], empty: "No chats yet." }), defaultCurrent: "lib", children: <div className="p-5"><h1 className="flex items-center gap-2 text-xl font-semibold"><MessageCircle aria-hidden className="size-5" />Library</h1></div> } },
  { name: "Narrow, like a phone", props: { ...store, className: `${frame} max-w-90`, defaultCurrent: "customers", children: <Customer /> } },
] as unknown as { name: string; props: Record<string, unknown> }[]

export function Live({ component: Sidebar }: { component: ComponentType<SidebarProps> }) {
  const [current, setCurrent] = useState("customers")
  const page = shop.flatMap((g) => g.items).find((i) => i.id === current)
  return (
    <Sidebar {...store} current={current} onNavigate={setCurrent}>
      {current === "customers" ? <Customer /> : <div className="p-5"><h1 key={current} className="text-xl font-semibold transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{page?.name}</h1></div>}
    </Sidebar>
  )
}
