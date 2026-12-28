import { Pencil } from "lucide-react"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { Sheet, SheetSection } from "@/components/sheet/sheet"
import cups from "@/site/photos/cups.webp"

const facts = [["Price", "$24"], ["In stock", "42"], ["Size", "8 × 7 cm"], ["Weight", "240 g"], ["Made in", "Bat Trang"]]

export default function Example() {
  return (
    <Sheet
      title="Stoneware cups"
      description="SKU 014"
      cover={cups}
      trigger={<Button>View product</Button>}
      foot={
        <div className="flex justify-end">
          <Button tone="solid">Restock</Button>
        </div>
      }
    >
      <SheetSection title="About" action={<IconButton aria-label="Edit about"><Pencil aria-hidden /></IconButton>}>
        <p className="text-pretty text-muted-foreground">Fired at 1,250 degrees and safe in the microwave. Each glaze comes out a little different.</p>
      </SheetSection>
      <SheetSection title="Details">
        <dl className="flex flex-col gap-2.5 text-sm">
          {facts.map(([name, value]) => (
            <div key={name} className="flex justify-between">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </SheetSection>
    </Sheet>
  )
}
