import { Accordion } from "@/components/accordion/accordion"

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <Accordion
        multiple
        label="Your order"
        defaultOpen={["delivery"]}
        items={[
          { id: "address", title: "Address", note: "Home", content: "14 Lakeview Road, Building B." },
          { id: "delivery", title: "Delivery", note: "$4.00", content: "Arrives in 3 to 5 days." },
          { id: "gift", title: "Gift wrap", note: "Sold out", content: "Paper and a card.", disabled: true },
          { id: "payment", title: "Payment", note: "Visa 4242", content: "You pay when the order ships." },
        ]}
      />
    </div>
  )
}
