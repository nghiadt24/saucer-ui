import { Radio } from "@base-ui/react/radio"
import { RadioGroup as Base } from "@base-ui/react/radio-group"
import { useId } from "react"
import { choiceBox, ChoiceError, ChoiceHeading, choiceMark, ChoiceRow, useChoice, type ChoiceText } from "@/components/choice-group/choice-group"
import { cn } from "@/lib/utils"

export type RadioOption = { id: string; name: string; hint?: string; disabled?: boolean }
export type RadioGroupProps = ChoiceText & {
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  name?: string
  id?: string
  "data-testid"?: string
  disabled?: boolean
  className?: string
}

function Row({ option, disabled }: { option: RadioOption; disabled?: boolean }) {
  const { id, aria } = useChoice({ hint: option.hint })
  return (
    <ChoiceRow id={id} label={option.name} hint={option.hint} disabled={disabled}>
      <Radio.Root {...aria} value={option.id} disabled={disabled} className={cn(choiceMark, choiceBox, "rounded-full group-data-invalid/radios:border-destructive!")}>
        <Radio.Indicator keepMounted className="size-2 rounded-full bg-signal-foreground transition-transform duration-400 ease-spring motion-reduce:transition-none data-unchecked:scale-0 data-unchecked:duration-150" />
      </Radio.Root>
    </ChoiceRow>
  )
}

export function RadioGroup({ label, hint, error, options, onValueChange, className, ...props }: RadioGroupProps) {
  const id = useId()
  return (
    <div className={cn("min-w-0", className)}>
      <ChoiceHeading {...{ id, label, hint }} />
      <Base
        {...props}
        onValueChange={onValueChange && ((next) => onValueChange(next as string))}
        aria-labelledby={`${id}-name`}
        aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
        aria-invalid={!!error || undefined}
        data-invalid={error ? "" : undefined}
        className="group/radios flex flex-col"
      >
        {options.map((o) => <Row key={o.id} option={o} disabled={props.disabled || o.disabled} />)}
      </Base>
      <ChoiceError id={id} error={error} />
    </div>
  )
}
