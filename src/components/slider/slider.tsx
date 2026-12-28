import { Slider as Base } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

export type SliderProps = {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Text in place of the number, such as "4 images". */
  format?: (value: number) => string
  /** Says what the two ends mean, when the number cannot say it itself. */
  ends?: [string, string]
  disabled?: boolean
}

/** A slider. With few steps there is a tick at each one. Pressing or using keys glides the thumb there. Dragging makes the thumb follow the hand. */
export function Slider({ label, min = 0, max = 100, step = 1, format, ends, onValueChange, ...props }: SliderProps) {
  const stops = (max - min) / step
  const move = "transition-[inset-inline-start,width] duration-320 ease-pop group-data-dragging/slider:duration-0 motion-reduce:transition-none"
  return (
    <Base.Root {...props} min={min} max={max} step={step} onValueChange={(next) => onValueChange?.(next as number)} thumbAlignment="edge" className="group/slider text-sm data-disabled:opacity-50">
      <div className="flex items-baseline justify-between gap-3">
        <Base.Label className="font-medium">{label}</Base.Label>
        <Base.Value className="text-muted-foreground tabular-nums">{(_, values) => (format ? format(values[0]) : values[0])}</Base.Value>
      </div>
      <Base.Control className="flex h-10 cursor-pointer touch-none items-center select-none group-data-disabled/slider:cursor-not-allowed">
        <Base.Track className="relative h-2 w-full rounded-sm bg-border">
          <Base.Indicator className={cn("rounded-sm bg-signal", move)} />
          {stops <= 10 && (
            <span aria-hidden className="absolute inset-x-2 inset-y-0 flex items-center justify-between">
              {Array.from({ length: stops + 1 }, (_, i) => <span key={i} className="h-1 w-0.5 rounded-xs bg-card opacity-80" />)}
            </span>
          )}
          <Base.Thumb
            getAriaValueText={(_, now) => (format ? format(now) : String(now))}
            className={cn("group/thumb outline-none", move)}
          >
            <span className="block h-6 w-4 rounded-md border border-input bg-card shadow-1 transition duration-300 ease-spring group-hover/slider:border-signal group-has-focus-visible/thumb:ring-2 group-has-focus-visible/thumb:ring-ring group-data-dragging/slider:scale-y-120 group-data-dragging/slider:border-signal motion-reduce:transition-none" />
          </Base.Thumb>
        </Base.Track>
      </Base.Control>
      {ends && <div aria-hidden className="flex justify-between gap-3 text-muted-foreground"><span>{ends[0]}</span><span>{ends[1]}</span></div>}
    </Base.Root>
  )
}
