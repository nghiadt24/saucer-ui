import { Popover } from "@base-ui/react/popover"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { ChevronDown } from "lucide-react"
import { useId } from "react"
import { Slider } from "@/components/slider/slider"
import { press } from "@/lib/motion"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { ratios, wideness, type Ratio } from "./image"
import type { ImageState } from "./use-image-screen"

/** A rectangle with the right ratio, with the same area for every shape. */
export function RatioMark({ ratio, size = 16, className }: { ratio: Ratio; size?: number; className?: string }) {
  const w = Math.sqrt(wideness(ratio))
  return <span aria-hidden style={{ width: Math.round(size * w), height: Math.round(size / w) }} className={cn("block shrink-0 rounded-sm border-2 border-current", className)} />
}

/** Image shape, image count, prompt strength. Changes made while generating only apply to the next run. */
export function LookOptions({ state }: { state: ImageState }) {
  const { text, look, setLook, locked } = state
  const id = useId()
  return (
    <div className="flex flex-col gap-5 text-sm">
      <div>
        <p id={id} className="pb-2 font-medium">{text.ratio}</p>
        <RadioGroup aria-labelledby={id} disabled={locked} value={look.ratio} onValueChange={(ratio) => setLook({ ...look, ratio: ratio as Ratio })} className="grid grid-cols-5 gap-1">
          {ratios.map((r) => (
            <Radio.Root key={r} value={r} aria-label={text.ratios[r]} className={cn(press, "group flex cursor-pointer flex-col items-center gap-1 rounded-control border border-transparent pt-1 pb-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-checked:border-border data-checked:bg-card data-checked:text-foreground data-checked:shadow-1 data-disabled:cursor-not-allowed data-disabled:opacity-50")}>
              <span className="grid h-10 place-items-center"><RatioMark ratio={r} size={20} className="transition duration-350 ease-spring group-data-checked:scale-115 group-data-checked:border-signal motion-reduce:transition-none" /></span>
              <span className="text-xs font-medium">{text.ratios[r]}</span>
            </Radio.Root>
          ))}
        </RadioGroup>
      </div>
      <Slider label={text.count} min={1} max={4} value={look.count} onValueChange={(count) => setLook({ ...look, count })} format={text.images} disabled={locked} />
      <Slider label={text.closeness} step={5} value={look.closeness} onValueChange={(closeness) => setLook({ ...look, closeness })} ends={[text.loose, text.close]} disabled={locked} />
    </div>
  )
}

/** A button on the composer tray that states the current choice. Press it to see all the options. */
export function LookButton({ state }: { state: ImageState }) {
  const { text, look, locked } = state
  const [container, findContainer] = useThemeContainer()
  const now = `${text.ratios[look.ratio]}, ${text.images(look.count)}`
  return (
    <Popover.Root>
      <Popover.Trigger ref={findContainer} disabled={locked} aria-label={`${text.options}, ${now}`} className={cn(press, "group inline-flex h-10 min-w-0 cursor-pointer items-center gap-2 rounded-control pr-2 pl-3 text-sm font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-50 data-popup-open:bg-accent")}>
        <span className="grid w-5 place-items-center text-muted-foreground"><RatioMark key={look.ratio} ratio={look.ratio} size={13} className="transition duration-350 ease-spring starting:scale-50 motion-reduce:transition-none" /></span>
        <span className="truncate">{now}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-350 ease-spring group-data-popup-open:rotate-180 motion-reduce:transition-none" />
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Positioner side="top" align="start" sideOffset={8} collisionPadding={8} className="z-50 outline-none">
          <Popover.Popup aria-label={text.options} className="w-90 max-w-(--available-width) origin-(--transform-origin) rounded-field border bg-muted p-1 text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:translate-y-3 data-starting-style:scale-90 data-starting-style:opacity-0 motion-reduce:transition-none">
            <div className="rounded-2xl bg-card p-4 shadow-1"><LookOptions state={state} /></div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
