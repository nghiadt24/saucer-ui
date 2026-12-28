import { Check, Pencil, Phone } from "lucide-react"
import { useState, type ComponentType, type ReactNode } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { Badge } from "@/components/badge/badge"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { TextField } from "@/components/text-field/text-field"
import blossom from "@/site/photos/blossom.webp"
import bottles from "@/site/photos/bottles.webp"
import cups from "@/site/photos/cups.webp"
import room from "@/site/photos/room.webp"
import { cn } from "@/lib/utils"
import { SheetSection, type SheetProps } from "./sheet"

const Facts = ({ list }: { list: [string, ReactNode][] }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">{list.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="min-w-0 truncate text-end font-medium tabular-nums">{v}</dd></div>)}</dl>
)
const Big = ({ list }: { list: [string, string][] }) => (
  <dl className="grid grid-cols-3 gap-3">{list.map(([k, v]) => <div key={k} className="flex min-w-0 flex-col-reverse"><dt className="truncate text-sm text-muted-foreground">{k}</dt><dd className="truncate text-xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
)
const Edit = ({ of }: { of: string }) => <IconButton aria-label={`Edit ${of}`} className="cursor-pointer"><Pencil aria-hidden /></IconButton>
const foot = (main: string, other?: string) => <div className="flex justify-end gap-2">{other && <Button>{other}</Button>}<Button tone="solid">{main}</Button></div>

const goods = [
  { name: "Multicolor ceramic cups", code: "CC 014", photo: cups, price: "$18.00", left: "42", sold: "318", on: true, about: "Fired at 1,250 degrees and microwave safe. Six cups to a set, each glaze a little different.", size: "8 × 7 cm", weight: "240 g", from: "Portland" },
  { name: "Face wash and cream set", code: "SK 207", photo: bottles, price: "$42.00", left: "9", sold: "1,204", on: true, about: "Two items sold together, brown glass bottles, no fragrance.", size: "18 × 6 cm", weight: "520 g", from: "Denver" },
  { name: "Moss green velvet sofa", code: "FN 031", photo: room, price: "$1,490.00", left: "3", sold: "27", on: false, about: "Oak frame, cushion covers come off to wash. Delivered in seven days.", size: "210 × 88 cm", weight: "61 kg", from: "Austin" },
  { name: "Silk cherry blossom branch", code: "FL 119", photo: blossom, price: "$9.50", left: "120", sold: "560", on: true, about: "Silk petals, a stem you can bend, no fading in the sun.", size: "90 cm long", weight: "80 g", from: "Boston" },
]
const product = (g: (typeof goods)[number]) => ({
  title: g.name,
  description: g.code,
  cover: g.photo,
  foot: foot("Restock", "Stop selling"),
  children: [
    <SheetSection key="n"><Big list={[["In stock", g.left], ["Sold", g.sold], ["Rating", "4.8"]]} /></SheetSection>,
    <SheetSection key="d" title="Description" action={<Edit of="description" />}><p className="text-pretty text-muted-foreground">{g.about}</p></SheetSection>,
    <SheetSection key="f" title="Details" action={<Edit of="details" />}><Facts list={[["Price", g.price], ["Status", <Badge key="b" tone={g.on ? "success" : "neutral"}>{g.on ? "On sale" : "Hidden"}</Badge>], ["Size", g.size], ["Weight", g.weight], ["Made in", g.from]]} /></SheetSection>,
  ],
})

const stops = [["Order received", "8:30 am"], ["Packed", "9:15 am"], ["On the way", "1:40 pm"], ["At your door", "About 2:20 pm"]]
const now = 2

export const states: { name: string; props: SheetProps }[] = [
  {
    name: "Customer profile, no photo",
    props: {
      trigger: <Button>View customer</Button>,
      title: "Ben Carter",
      description: "ben@example.com",
      media: <Avatar name="Ben Carter" size="medium" />,
      foot: foot("Message"),
      children: [
        <SheetSection key="n"><Big list={[["Orders", "14"], ["Spent", "$620"], ["Returns", "0"]]} /></SheetSection>,
        <SheetSection key="l" title="Bought recently">
          <ul className="flex flex-col gap-3">{goods.slice(0, 3).map((g) => <li key={g.code} className="flex items-center gap-3 text-sm"><img src={g.photo} alt="" className="size-10 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate font-medium">{g.name}</span><span className="text-muted-foreground tabular-nums">{g.price}</span></li>)}</ul>
        </SheetSection>,
        <SheetSection key="g" title="Notes" action={<Edit of="notes" />}><p className="text-pretty text-muted-foreground">Likes blue glaze and only takes deliveries in the afternoon. Often buys gifts, so wrap each item on its own.</p></SheetSection>,
      ],
    },
  },
  {
    name: "Short form",
    props: {
      trigger: <Button>Edit contact</Button>,
      title: "Ben Carter",
      description: "Edit contact",
      media: <Avatar name="Ben Carter" size="medium" />,
      foot: foot("Save"),
      children: <SheetSection><div className="flex flex-col gap-4"><TextField label="Name" defaultValue="Ben Carter" /><TextField label="Email" defaultValue="ben@example.com" /><TextField label="Phone" optional /></div></SheetSection>,
    },
  },
  {
    name: "Order on the way, from the bottom",
    props: {
      trigger: <Button>Track order</Button>,
      side: "bottom",
      title: "Multicolor ceramic cups",
      description: "Order 2048",
      media: <img src={cups} alt="" className="size-10 rounded-control object-cover" />,
      children: [
        <SheetSection key="t">
          <p className="text-3xl font-semibold tabular-nums">2:20 pm</p>
          <p className="text-muted-foreground">Three more stops before yours</p>
          <div aria-hidden className="mt-4 grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className={cn("h-1.5 rounded-lg", i < now ? "bg-signal" : "bg-border")} />)}</div>
        </SheetSection>,
        <SheetSection key="s"><ol className="flex flex-col gap-3">{stops.map(([s, at], i) => <li key={s} className={cn("flex items-center gap-3 text-sm", i > now && "text-muted-foreground")}><span className="grid size-5 place-items-center text-signal-ink">{i < now ? <Check aria-label="Done" className="size-4" strokeWidth={2.6} /> : <span className={cn("size-2 rounded-lg", i === now ? "bg-signal" : "bg-border")} />}</span><span className={cn("flex-1", i === now && "font-semibold")}>{s}</span><span className="text-muted-foreground tabular-nums">{at}</span></li>)}</ol></SheetSection>,
        <SheetSection key="p"><div className="flex items-center gap-3"><Avatar name="Leo Marsh" size="medium" /><div className="min-w-0 flex-1"><p className="font-medium">Leo Marsh</p><p className="text-sm text-muted-foreground">Delivery driver</p></div><Button><Phone aria-hidden className="size-4.5" />Call</Button></div></SheetSection>,
      ],
    },
  },
  {
    name: "From the left, text only",
    props: {
      trigger: <Button>Open notes</Button>,
      side: "left",
      title: "Team notes",
      children: <SheetSection><p className="text-pretty text-muted-foreground">Recount the bowls in stock before Friday. A bulk buyer in Boston asked for 40 more sets.</p></SheetSection>,
    },
  },
]

/** Stock list: press a row to open it. */
export function Live({ component: Sheet }: { component: ComponentType<SheetProps> }) {
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-field border bg-card p-2">
      <ul className="flex flex-col gap-0.5">
        {goods.map((g, i) => (
          <li key={g.code}>
            <button type="button" onClick={() => { setAt(i); setOpen(true) }} className="flex h-14 w-full cursor-pointer items-center gap-3 rounded-control px-2 text-start transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
              <img src={g.photo} alt="" className="size-10 rounded-lg object-cover" />
              <span className="min-w-0 flex-1 truncate font-medium">{g.name}</span>
              <span className="text-sm text-muted-foreground tabular-nums">{g.price}</span>
            </button>
          </li>
        ))}
      </ul>
      <Sheet {...product(goods[at])} open={open} onOpenChange={setOpen} />
    </div>
  )
}
