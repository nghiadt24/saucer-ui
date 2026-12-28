import { Checkbox as Base } from "@base-ui/react/checkbox"
import { choiceBox, choiceMark, ChoiceRow, useChoice, type ToggleProps } from "@/components/choice-group/choice-group"
import { cn } from "@/lib/utils"

export type CheckboxProps = ToggleProps & {
  /** Only some of the items below are ticked. */
  partial?: boolean
}

/** The stroke draws itself in when ticked and pulls back when cleared. */
const stroke = "opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset,opacity] delay-60 duration-300 ease-soft motion-reduce:transition-none"

export function Checkbox({ label, hint, error, partial, onCheckedChange, className, ...props }: CheckboxProps) {
  const { id, aria } = useChoice({ hint, error })
  return (
    <ChoiceRow {...{ id, label, hint, error, className }} disabled={props.disabled}>
      <Base.Root {...props} {...aria} indeterminate={partial} onCheckedChange={onCheckedChange && ((next) => onCheckedChange(next))} className={cn(choiceMark, choiceBox, "rounded-md")}>
        <Base.Indicator
          keepMounted
          render={
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="group/mark size-3.5">
              <path d="M2.5 7.5 5.5 10.5 11.5 4" pathLength={1} className={cn(stroke, "group-data-checked/mark:opacity-100 group-data-checked/mark:[stroke-dashoffset:0]")} />
              <path d="M3 7h8" pathLength={1} className={cn(stroke, "group-data-indeterminate/mark:opacity-100 group-data-indeterminate/mark:[stroke-dashoffset:0]")} />
            </svg>
          }
        />
      </Base.Root>
    </ChoiceRow>
  )
}
