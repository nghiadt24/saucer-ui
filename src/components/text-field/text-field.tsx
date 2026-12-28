import { Field } from "@base-ui/react/field"
import { CircleAlert } from "lucide-react"
import { useRef, type ComponentProps, type MouseEvent, type ReactNode } from "react"
import { useShake } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"

export type TextFieldProps = Omit<ComponentProps<"input">, "size" | "children" | "value" | "defaultValue"> & {
  label: string
  /** What to know before typing. An error takes its place. */
  hint?: string
  /** Any text puts the field in the error state. Say how to fix it. */
  error?: string
  /** Shows "Optional" next to the label. */
  optional?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Text or an icon before and after the typing area. */
  start?: ReactNode
  end?: ReactNode
  /** Several lines, growing with the text. */
  multiline?: boolean
}

/** A press on the leading text or the empty space in the box puts the cursor in the field. */
function focusInside(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement
  if (target.closest("input, textarea, button, a, label")) return
  event.preventDefault()
  event.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus()
}

export function TextField({ label, hint, error, optional, disabled, name, className, start, end, multiline, onValueChange, ...control }: TextFieldProps) {
  const words = useWords()
  const boxRef = useRef<HTMLDivElement>(null)
  useShake(boxRef, !!error)
  return (
    <Field.Root invalid={!!error} disabled={disabled} name={name} className={cn("group flex min-w-0 flex-col", className)}>
      <div className="flex items-baseline justify-between gap-4 pb-2 text-sm">
        <Field.Label className="font-medium">{label}</Field.Label>
        {optional && <span className="shrink-0 text-muted-foreground">{words.optional}</span>}
      </div>
      <div
        ref={boxRef}
        onMouseDown={focusInside}
        className={cn(
          "flex min-h-10 min-w-0 cursor-text items-center gap-2 rounded-control border bg-muted px-3 transition duration-200 ease-soft motion-reduce:transition-none not-group-data-disabled:hover:border-input focus-within:border-ring focus-within:bg-card focus-within:ring-2 focus-within:ring-ring",
          "group-data-invalid:border-destructive group-data-invalid:focus-within:border-destructive group-data-invalid:focus-within:ring-destructive group-data-disabled:cursor-not-allowed group-data-disabled:bg-transparent",
          multiline && "py-2",
        )}
      >
        {start && <span className="shrink-0 text-muted-foreground">{start}</span>}
        <Field.Control
          {...control}
          onValueChange={onValueChange && ((next) => onValueChange(next))}
          render={multiline ? <textarea rows={3} /> : undefined}
          className={cn(
            "w-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-muted-foreground",
            multiline && "field-sizing-content max-h-60 min-h-18 resize-none",
          )}
        />
        {end && <span className="shrink-0 text-muted-foreground">{end}</span>}
      </div>
      {/* The hint closes as the error opens. Their heights balance out, so the field below doesn't move. */}
      <div aria-live="polite" className="text-sm text-pretty">
        <Reveal open={!!hint && !error}>
          <Field.Description className="pt-2 text-muted-foreground">{hint}</Field.Description>
        </Reveal>
        <Reveal open={!!error}>
          <Field.Error match className="flex gap-2 pt-2 text-destructive">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </Field.Error>
        </Reveal>
      </div>
    </Field.Root>
  )
}
