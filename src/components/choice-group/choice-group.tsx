import { CircleAlert } from "lucide-react"
import { createContext, use, useId, useRef, type ReactNode } from "react"
import { useShake } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"

export type ChoiceText = {
  label: string
  /** One line of explanation. */
  hint?: string
  /** Any text puts it in the error state. Say how to fix it. */
  error?: string
}

/** Props shared by checkbox and switch. */
export type ToggleProps = ChoiceText & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  name?: string
  value?: string
  id?: string
  "data-testid"?: string
  disabled?: boolean
  className?: string
}

/** Shared by every mark: checkbox, radio dot and switch. */
export const choiceMark =
  "flex shrink-0 cursor-[inherit] items-center justify-center outline-ring [transition-property:scale,background-color,border-color] [transition-duration:380ms,180ms,180ms] [transition-timing-function:cubic-bezier(0.34,1.9,0.5,1),ease-out] group-active/row:[transition-duration:90ms,180ms] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 data-disabled:opacity-50"
export const choiceBox =
  "size-5 not-data-disabled:group-active/row:scale-78 border border-input bg-card text-signal-foreground not-aria-invalid:group-hover/row:not-data-disabled:border-signal group-hover/row:not-data-disabled:not-data-checked:not-data-indeterminate:bg-accent data-checked:border-signal data-checked:bg-signal data-indeterminate:border-signal data-indeterminate:bg-signal aria-invalid:border-destructive"

/** The group's error is passed to each item, because screen readers announce errors on the field and not on the group. */
const GroupError = createContext<string | undefined>(undefined)

/** Links the name, hint and error to the field. Name and hint are linked separately so they are not read as one. */
export function useChoice({ hint, error }: Pick<ChoiceText, "hint" | "error">) {
  const id = useId()
  const groupError = use(GroupError)
  const described = [hint && `${id}-hint`, error ? `${id}-error` : groupError].filter(Boolean).join(" ")
  return {
    id,
    aria: { "aria-labelledby": `${id}-name`, "aria-describedby": described || undefined, "aria-invalid": !!error || !!groupError || undefined },
  }
}

type RowProps = ChoiceText & {
  id: string
  disabled?: boolean
  className?: string
  children: ReactNode
}

/** One row: the mark first, then the name. The whole row can be pressed. */
export function ChoiceRow({ id, label, hint, error, disabled, className, children }: RowProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label className={cn("group/row flex cursor-pointer items-start gap-3 py-2 pointer-coarse:py-2.5", disabled && "cursor-not-allowed")}>
        {/* As tall as the first line of text, so the mark lines up with the name with or without a hint. */}
        <span className="flex h-6 items-center">{children}</span>
        <span className="min-w-0 flex-1 wrap-break-word">
          <span id={`${id}-name`} className={cn("block text-base", disabled && "text-muted-foreground")}>{label}</span>
          {hint && <span id={`${id}-hint`} className="block text-sm text-pretty text-muted-foreground">{hint}</span>}
        </span>
      </label>
      <ChoiceError id={id} error={error} />
    </div>
  )
}

export function ChoiceError({ id, error }: { id: string; error?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useShake(ref, !!error)
  return (
    <div ref={ref} aria-live="polite">
      <Reveal open={!!error}>
        <p id={`${id}-error`} className="flex gap-2 pt-1 text-sm text-pretty text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      </Reveal>
    </div>
  )
}

export function ChoiceHeading({ id, label, hint }: Pick<ChoiceText, "label" | "hint"> & { id: string }) {
  return (
    <div className="pb-1 text-sm">
      <p id={`${id}-name`} className="font-medium">{label}</p>
      {hint && <p id={`${id}-hint`} className="text-pretty text-muted-foreground">{hint}</p>}
    </div>
  )
}

export type ChoiceGroupProps = ChoiceText & { className?: string; children: ReactNode }

/** One label for several checkboxes or switches. */
export function ChoiceGroup({ label, hint, error, className, children }: ChoiceGroupProps) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={`${id}-name`} aria-describedby={hint && `${id}-hint`} className={cn("min-w-0", className)}>
      <ChoiceHeading {...{ id, label, hint }} />
      <GroupError value={error && `${id}-error`}>
        <div className="flex flex-col">{children}</div>
      </GroupError>
      <ChoiceError id={id} error={error} />
    </div>
  )
}
