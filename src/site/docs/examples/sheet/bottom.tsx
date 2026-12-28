import { Button } from "@/components/button/button"
import { Sheet, SheetSection } from "@/components/sheet/sheet"

const stops = [["Packed", "9:15 AM"], ["Picked up", "11:40 AM"], ["Out for delivery", "1:40 PM"]]

export default function Example() {
  return (
    <Sheet side="bottom" title="Order 2048" description="Stoneware cups" trigger={<Button>Track order</Button>}>
      <SheetSection>
        <p className="text-3xl font-semibold tabular-nums">2:20 PM</p>
        <p className="text-muted-foreground">Three stops before yours</p>
      </SheetSection>
      <SheetSection title="So far">
        <dl className="flex flex-col gap-3 text-sm">
          {stops.map(([stop, time]) => (
            <div key={stop} className="flex justify-between">
              <dt>{stop}</dt>
              <dd className="text-muted-foreground tabular-nums">{time}</dd>
            </div>
          ))}
        </dl>
      </SheetSection>
    </Sheet>
  )
}
