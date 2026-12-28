import type { ComponentType } from "react"
import { useState } from "react"
import { Button } from "@/components/button/button"
import cups from "@/site/photos/cups.webp"
import type { BannerProps } from "./banner"

const nothing = () => {}
export const states: { name: string; props: BannerProps }[] = [
  { name: "Nearly out of quota", props: { title: "You have used 86% of this month's quota", children: "At this pace it runs out on Thursday. A new quota starts on January 1.", meter: 0.86, action: <Button tone="solid">Upgrade</Button>, onClose: nothing } },
  { name: "Payment failed", props: { tone: "danger", title: "Your card was just declined", children: "Your Team plan runs until December 31. Change cards to avoid a break.", action: <Button tone="solid">Change card</Button> } },
  { name: "Job done", props: { tone: "success", title: "The domain shop.example.com is live", children: "Customers who visit this address land in your shop.", onClose: nothing } },
  { name: "With a picture, two buttons", props: { title: "The winter pottery collection is ready", children: "18 items, nobody can see them until you publish.", media: <img src={cups} alt="" className="size-10 rounded-control object-cover" />, action: <><Button>Preview</Button><Button tone="solid">Publish</Button></>, onClose: nothing } },
  { name: "A single line", props: { title: "You are viewing the version saved on December 12" } },
]

export function Live({ component: Banner }: { component: ComponentType<BannerProps> }) {
  const [turn, setTurn] = useState(0)
  const [used, setUsed] = useState(0.62)
  return (
    <div className="flex flex-col gap-3">
      <Banner key={turn} title="Photo storage is almost full" meter={used} action={<Button onClick={() => setUsed((u) => (u > 0.9 ? 0.2 : u + 0.12))}>Upload more photos</Button>} onClose={nothing}>Once full, new photos are not saved. Old photos stay as they are.</Banner>
      <div><Button onClick={() => setTurn((t) => t + 1)}>Show again</Button></div>
    </div>
  )
}
