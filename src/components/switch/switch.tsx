import { Switch as Base } from "@base-ui/react/switch"
import { choiceMark, ChoiceRow, useChoice, type ToggleProps } from "@/components/choice-group/choice-group"
import { cn } from "@/lib/utils"

export type SwitchProps = ToggleProps

export function Switch({ label, hint, error, onCheckedChange, className, ...props }: SwitchProps) {
  const { id, aria } = useChoice({ hint, error })
  return (
    <ChoiceRow {...{ id, label, hint, error, className }} disabled={props.disabled}>
      <Base.Root
        {...props}
        {...aria}
        onCheckedChange={onCheckedChange && ((next) => onCheckedChange(next))}
        className={cn(choiceMark, "h-6 w-10 justify-start rounded-lg bg-input p-0.5 data-checked:bg-signal aria-invalid:bg-destructive")}
      >
        {/* The knob stretches while held, then slides across with a light bounce. */}
        <Base.Thumb className="h-5 w-5 rounded-md bg-card transition-[translate,width,background-color] duration-400 ease-spring motion-reduce:transition-none data-checked:translate-x-4 data-checked:bg-signal-foreground not-data-disabled:group-active/row:w-6.5 data-checked:not-data-disabled:group-active/row:translate-x-2.5" />
      </Base.Root>
    </ChoiceRow>
  )
}
