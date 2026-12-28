import { Tabs } from "@/components/tabs/tabs"

export default function Example() {
  return (
    <Tabs
      className="w-full"
      variant="sheet"
      label="Order"
      items={[
        { id: "details", name: "Details", content: <p>Two posters, one banner.</p> },
        { id: "delivery", name: "Delivery", content: <p>Arrives on Friday before noon.</p> },
      ]}
    />
  )
}
