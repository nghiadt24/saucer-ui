import { Accordion } from "@/components/accordion/accordion"

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <Accordion
        label="Common questions"
        defaultOpen={["cancel"]}
        items={[
          { id: "cancel", title: "Can I cancel any time?", content: "Yes. Your plan stays on until the day it was paid for." },
          { id: "rights", title: "Who owns the images I make?", content: "You do, on every plan. Sell them, print them, use them in ads." },
          { id: "team", title: "Can I add people halfway through the month?", content: "Yes. You only pay for the days they are with you." },
        ]}
      />
    </div>
  )
}
