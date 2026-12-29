import { useState, type ComponentType } from "react"
import type { AccordionItem, AccordionProps } from "./accordion"

const questions: AccordionItem[] = [
  { id: "cancel", title: "Can I cancel any time?", content: "Yes. Cancel from Settings and your plan stays on until the day it was paid for. We keep your projects for 90 days after that, in case you come back." },
  { id: "unused", title: "What happens to images I don't use?", content: "They roll over for one month. After that the count starts again from your plan's monthly amount." },
  { id: "rights", title: "Who owns the images I make?", content: "You do, on every plan. You can sell them, print them and use them in ads without asking us." },
  { id: "team", title: "Can I add people halfway through the month?", content: "Yes. You only pay for the days they are with you. The next bill shows each person on their own line." },
]

const order: AccordionItem[] = [
  { id: "address", title: "Delivery address", note: "Home", content: "14 Lakeview Road, Building B. Leave it at the front desk after 6 pm." },
  { id: "delivery", title: "Delivery", note: "$4.00", content: <ul className="flex flex-col gap-1"><li>Standard, 3 to 5 days, $4.00</li><li>Next day, before noon, $12.00</li></ul> },
  { id: "gift", title: "Gift wrap", note: "Sold out", disabled: true, content: "Paper and a card." },
  { id: "payment", title: "Payment", note: "Visa 4242", content: "You pay when the order ships, not today." },
]

export const states: { name: string; props: AccordionProps }[] = [
  { name: "Several open, one locked", props: { label: "Your order", items: order, defaultOpen: ["delivery"], multiple: true } },
  { name: "All closed", props: { label: "Questions", items: questions.slice(0, 3) } },
  { name: "Long names", props: { label: "Files", items: [{ id: "a", title: "What if the name of a row runs on for much longer than anyone planned when they drew the frame?", note: "Updated yesterday", content: "It wraps, and the button stays in the middle." }] } },
]

export function Live({ component: Accordion }: { component: ComponentType<AccordionProps> }) {
  const [open, setOpen] = useState(["cancel"])
  return <Accordion label="Common questions" items={questions} open={open} onOpenChange={setOpen} />
}
