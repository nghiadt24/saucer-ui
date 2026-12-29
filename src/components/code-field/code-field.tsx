import { Field } from "@base-ui/react/field"
import { CircleAlert } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useShake } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { cn } from "@/lib/utils"

export type CodeFieldProps = {
  label: string
  /** How many digits. */
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Runs when the last digit is in, so nobody has to press a button. */
  onComplete?: (value: string) => void
  hint?: string
  /** Any text puts the field in the error state. The next digit typed starts the code over. */
  error?: string
  /** The code is being checked: it stays visible and cannot change. */
  busy?: boolean
  disabled?: boolean
  name?: string
  className?: string
}

/** One real input lies over the boxes, so pasting, codes filled in from a message and screen readers all work. */
export function CodeField({ label, length = 6, value, defaultValue = "", onValueChange, onComplete, hint, error, busy, disabled, name, className }: CodeFieldProps) {
  const [inner, setInner] = useState(defaultValue)
  const code = value ?? inner
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useShake(box, !!error)
  useEffect(() => { if (error && document.activeElement === input.current) input.current?.select() }, [error])

  const change = (typed: string) => {
    const next = typed.replace(/\D/g, "").slice(0, length)
    if (next === code) return
    setInner(next)
    onValueChange?.(next)
    if (next.length === length) onComplete?.(next)
  }
  return (
    <Field.Root invalid={!!error} disabled={disabled} name={name} className={cn("group flex min-w-0 flex-col", className)}>
      <Field.Label className="w-fit pb-2 text-sm font-medium">{label}</Field.Label>
      <div ref={box} className="relative flex gap-2">
        <Field.Control
          ref={input} value={code} readOnly={busy} inputMode="numeric" autoComplete="one-time-code" onValueChange={change}
          // The digits always go in at the end, wherever the boxes were pressed. After an error the whole code is picked.
          onSelect={(e) => { const i = e.currentTarget; if (i.selectionStart === i.selectionEnd && i.selectionEnd !== i.value.length) i.setSelectionRange(i.value.length, i.value.length) }}
          onFocus={(e) => { if (error) e.currentTarget.select() }}
          className="absolute inset-0 z-1 w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent disabled:cursor-not-allowed"
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i} aria-hidden data-box
            className={cn(
              "grid h-14 min-w-0 max-w-14 flex-1 place-items-center rounded-control border bg-muted text-2xl font-semibold tabular-nums transition duration-200 ease-soft motion-reduce:transition-none",
              "group-data-invalid:border-destructive group-data-invalid:text-destructive group-data-disabled:bg-transparent group-data-disabled:text-muted-foreground",
              i === Math.min(code.length, length - 1) && !busy && "group-focus-within:border-ring group-focus-within:bg-card group-focus-within:ring-2 group-focus-within:ring-ring group-data-invalid:group-focus-within:border-destructive group-data-invalid:group-focus-within:ring-destructive",
              busy && "text-muted-foreground",
            )}
          >
            {code[i] && <span className="transition duration-300 ease-spring motion-reduce:transition-none starting:scale-50 starting:opacity-0">{code[i]}</span>}
          </span>
        ))}
      </div>
      <div aria-live="polite" className="text-sm text-pretty">
        <Reveal open={!!hint && !error}><Field.Description className="pt-2 text-muted-foreground">{hint}</Field.Description></Reveal>
        <Reveal open={!!error}><Field.Error match className="flex gap-2 pt-2 text-destructive"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{error}</Field.Error></Reveal>
      </div>
    </Field.Root>
  )
}
