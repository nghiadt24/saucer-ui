import { Select as Base } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"
import { useState, type CSSProperties } from "react"
import { useThemeContainer } from "@/lib/use-theme-container"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type SelectOption = {
  id: string
  name: string
  /** One short sentence on what this option is good for. */
  hint?: string
  disabled?: boolean
}

export type SelectProps = {
  /** Name of the field, for screen readers. */
  label: string
  options: SelectOption[]
  /** With `value` you keep the choice (`null` means nothing chosen yet). Without it the component keeps its own. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (id: string) => void
  placeholder?: string
  disabled?: boolean
  /** Sends the choice with a form. */
  name?: string
  id?: string
  "data-testid"?: string
  className?: string
}

export function Select({ label, options, value, defaultValue, onValueChange, placeholder, disabled, name, id, "data-testid": testId, className }: SelectProps) {
  const words = useWords()
  const [inner, setInner] = useState<string | null>(defaultValue ?? null)
  const [highlighted, setHighlighted] = useState<string>()
  const current = value === undefined ? inner : value
  // The name only rises after a change, not when the page opens.
  const [seen, setSeen] = useState({ current, moved: false })
  if (seen.current !== current) setSeen({ current, moved: true })
  const shown = options.find((o) => o.id === (highlighted ?? current))

  const hinted = options.some((o) => o.hint)
  const [container, findContainer] = useThemeContainer()

  return (
    <Base.Root
      items={options.map((o) => ({ value: o.id, label: o.name }))}
      value={current}
      onValueChange={(next) => {
        // Picking the row that is already picked changes nothing.
        if (!next || next === current) return
        setInner(next)
        onValueChange?.(next)
      }}
      onItemHighlighted={(id) => setHighlighted(id ?? undefined)}
      disabled={disabled}
      name={name}
      modal={false}
    >
      <Base.Trigger
        ref={findContainer}
        id={id}
        data-testid={testId}
        aria-label={label}
        className={cn(
          press,
          "group inline-flex h-10 min-w-0 cursor-pointer items-center gap-2 rounded-control pr-2 pl-3 text-sm font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-50 data-placeholder:text-muted-foreground data-popup-open:bg-accent",
          className,
        )}
      >
        {/* After choosing, the new name rises to replace the old one. */}
        <span key={current} className={cn("flex min-w-0", seen.moved && "transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none")}>
          <Base.Value className="truncate" placeholder={placeholder ?? words.choose} />
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-350 ease-spring group-data-popup-open:rotate-180 motion-reduce:transition-none" />
      </Base.Trigger>
      <Base.Portal container={container}>
        <Base.Positioner align="start" sideOffset={8} collisionPadding={8} alignItemWithTrigger={false} className="z-50 outline-none">
          <Base.Popup className={cn("w-64 max-w-(--available-width) origin-(--transform-origin) border text-sm text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-85 data-starting-style:opacity-0 data-[side=bottom]:data-starting-style:-translate-y-3 data-[side=top]:data-starting-style:translate-y-3 motion-reduce:transition-none", hinted ? "rounded-field bg-muted p-1" : "rounded-2xl bg-card")}>
            <Base.List className={cn("max-h-[min(19rem,max(8rem,calc(var(--available-height)-5rem)))] scroll-py-1 overflow-y-auto overscroll-contain rounded-2xl bg-card p-1 outline-none", hinted && "shadow-1")}>
              {options.map((o, i) => (
                <Base.Item
                  key={o.id}
                  value={o.id}
                  disabled={o.disabled}
                  style={{ "--late": `${40 + Math.min(i, 8) * 28}ms` } as CSSProperties}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control px-3 outline-none [transition-property:background-color,color,opacity,translate] [transition-duration:100ms,100ms,260ms,320ms] [transition-delay:0ms,0ms,var(--late),var(--late)] ease-soft starting:translate-y-2 starting:opacity-0 select-none motion-reduce:transition-none data-selected:font-medium data-selected:text-foreground data-disabled:cursor-not-allowed data-disabled:text-muted-foreground data-highlighted:bg-accent pointer-coarse:py-2"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Base.ItemText className="truncate">{o.name}</Base.ItemText>
                    {/* Touch screens have no hover, so the hint sits right under the name. */}
                    {o.hint && <span className="sr-only text-muted-foreground pointer-coarse:not-sr-only">{o.hint}</span>}
                  </span>
                  <Base.ItemIndicator>
                    <Check aria-hidden className="size-4 transition-transform delay-150 duration-350 ease-spring starting:scale-0 motion-reduce:transition-none" />
                  </Base.ItemIndicator>
                </Base.Item>
              ))}
            </Base.List>
            {hinted && (
              <p aria-hidden data-slot="hint" className="flex min-h-14 items-center px-4 text-muted-foreground pointer-coarse:hidden">
                {/* When the row changes, the hint rises to replace the old one. */}
                <span key={shown?.id} className="line-clamp-2 transition duration-250 ease-soft starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{shown?.hint}</span>
              </p>
            )}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
