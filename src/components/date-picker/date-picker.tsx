import { Popover } from "@base-ui/react/popover"
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { IconButton } from "@/components/icon-button/icon-button"
import { press } from "@/lib/motion"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { addDays, addMonths, allowed, clean, DAY, DAY_LONG, DAY_ONLY, firstOf, MONTH, say, today, weekday, within, type DateRange, type Span } from "./dates"

export type DatePickerProps = {
  /** Name of the field, for screen readers. */
  label: string
  /** A day as "2027-01-05". With `value` you keep it (`null` means nothing picked yet). Without it the component keeps its own. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (day: string | null) => void
  /** The first and the last day that can be picked, as "2027-01-05". */
  min?: string
  max?: string
  /** Shortcuts at the bottom. Each gets today and returns a day. */
  presets?: { name: string; day: (today: string) => string }[]
  /** Leaves out the Clear button. */
  required?: boolean
  placeholder?: string
  disabled?: boolean
  /** Sends the day with a form. */
  name?: string
  id?: string
  "data-testid"?: string
  className?: string
}

export type DateRangePickerProps = {
  /** Name of the field, for screen readers. */
  label: string
  /** The first and the last day. With `value` you keep them (`null` means nothing picked yet). Without it the component keeps its own. */
  value?: DateRange | null
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | null) => void
  min?: string
  max?: string
  /** Shortcuts at the bottom. Each gets today and returns a range. */
  presets?: { name: string; range: (today: string) => DateRange }[]
  required?: boolean
  placeholder?: string
  disabled?: boolean
  /** Sends two fields with a form: `<name>-from` and `<name>-to`. */
  name?: string
  id?: string
  "data-testid"?: string
  className?: string
}

/** Pick one day. One press picks it and closes. */
export function DatePicker({ value, defaultValue, onValueChange, presets, placeholder, name, ...rest }: DatePickerProps) {
  const words = useWords()
  const [inner, setInner] = useState(defaultValue ?? null)
  const day = clean(value === undefined ? inner : value)
  const list = presets ?? [{ name: words.today, day: (now) => now }, { name: words.tomorrow, day: (now) => addDays(now, 1) }]
  return (
    <>
      <Picker
        {...rest}
        value={day ? { from: day, to: day } : null}
        shown={day && say(day, words.locale, DAY)}
        placeholder={placeholder ?? words.pickDate}
        presets={list.map((p) => ({ name: p.name, range: (now) => { const d = p.day(now); return { from: d, to: d } } }))}
        onChange={(next) => { setInner(next?.from ?? null); onValueChange?.(next?.from ?? null) }}
      />
      {name && <input type="hidden" name={name} value={day ?? ""} disabled={rest.disabled} />}
    </>
  )
}

/** Pick a first and a last day. The second press closes it, and the order of the two does not matter. */
export function DateRangePicker({ value, defaultValue, onValueChange, presets, placeholder, name, ...rest }: DateRangePickerProps) {
  const words = useWords()
  const [inner, setInner] = useState(defaultValue ?? null)
  const given = value === undefined ? inner : value
  const [from, to] = [clean(given?.from), clean(given?.to)]
  const range = from && to ? { from, to } : null
  const list = presets ?? [7, 30].map((n) => ({ name: words.lastDays(n), range: (now: string) => ({ from: addDays(now, 1 - n), to: now }) }))
  return (
    <>
      <Picker
        {...rest}
        range
        value={range}
        // The year is said once when both days share it.
        shown={range && (range.from === range.to ? say(range.to, words.locale, DAY) : words.dateRange(say(range.from, words.locale, range.from.slice(0, 4) === range.to.slice(0, 4) ? DAY_ONLY : DAY), say(range.to, words.locale, DAY)))}
        placeholder={placeholder ?? words.pickDates}
        presets={list}
        onChange={(next) => { setInner(next); onValueChange?.(next) }}
      />
      {name && <input type="hidden" name={`${name}-from`} value={range?.from ?? ""} disabled={rest.disabled} />}
      {name && <input type="hidden" name={`${name}-to`} value={range?.to ?? ""} disabled={rest.disabled} />}
    </>
  )
}

type PickerProps = {
  label: string; value: DateRange | null; shown: string | null; placeholder: string; range?: boolean; min?: string; max?: string; required?: boolean; disabled?: boolean
  presets: { name: string; range: (today: string) => DateRange }[]
  onChange: (next: DateRange | null) => void
  id?: string; "data-testid"?: string; className?: string
}

function Picker({ label, value, shown, placeholder, disabled, id, "data-testid": testId, className, onChange, ...panel }: PickerProps) {
  const [open, setOpen] = useState(false)
  const [container, findContainer] = useThemeContainer()
  const popup = useRef<HTMLDivElement>(null)
  // The text only rises after a change, not when the page opens.
  const [seen, setSeen] = useState({ shown, moved: false })
  if (seen.shown !== shown) setSeen({ shown, moved: true })

  function done(next: DateRange | null) {
    setOpen(false)
    // Picking what is already picked changes nothing.
    if (next?.from !== value?.from || next?.to !== value?.to) onChange(next)
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        ref={findContainer}
        id={id}
        data-testid={testId}
        disabled={disabled}
        aria-label={shown ? `${label}: ${shown}` : label}
        className={cn(
          press,
          "group inline-flex h-10 w-fit max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-control pr-2 pl-3 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-popup-open:bg-accent",
          !shown && "text-muted-foreground",
          className,
        )}
      >
        <CalendarDays aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <span key={shown} className={cn("min-w-0 flex-1 truncate text-left tabular-nums", seen.moved && "transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none")}>{shown || placeholder}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-350 ease-spring group-data-popup-open:rotate-180 motion-reduce:transition-none" />
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Positioner align="start" sideOffset={8} collisionPadding={8} className="z-50 outline-none">
          <Popover.Popup
            ref={popup}
            aria-label={label}
            initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-day][tabindex='0']")}
            className="max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-tray border bg-muted p-1 text-sm text-card-foreground shadow-2 outline-none transition-[opacity,scale,translate] duration-320 ease-pop data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-85 data-starting-style:opacity-0 data-[side=bottom]:data-starting-style:-translate-y-3 data-[side=top]:data-starting-style:translate-y-3 motion-reduce:transition-none"
          >
            <Panel value={value} onDone={done} {...panel} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

const quick = cn(press, "h-10 shrink-0 cursor-pointer rounded-control px-3 font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40 aria-pressed:text-foreground")

/** Only drawn while open, so today is read in the browser and a half-picked range is forgotten on close. */
function Panel({ value, range, min, max, required, presets, onDone }: Pick<PickerProps, "value" | "range" | "min" | "max" | "required" | "presets"> & { onDone: (next: DateRange | null) => void }) {
  const words = useWords()
  const [now] = useState(today)
  const [draft, setDraft] = useState<Span>(value ?? { from: null, to: null })

  function pick(day: string) {
    if (!range) return onDone({ from: day, to: day })
    // The first press starts a range, the second ends it, whichever way round they are.
    if (!draft.from || draft.to) return setDraft({ from: day, to: null })
    const next = day < draft.from ? { from: day, to: draft.from } : { from: draft.from, to: day }
    setDraft(next)
    onDone(next)
  }

  return (
    <>
      <div className="w-76 rounded-field bg-card p-3 shadow-1">
        <Calendar value={draft} range={range} now={now} min={min} max={max} onPick={pick} />
      </div>
      <div className="flex w-76 pt-1">
        <div className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          {presets.map((p) => {
            const span = p.range(now)
            return <button key={p.name} type="button" className={quick} aria-pressed={span.from === draft.from && span.to === draft.to} disabled={!allowed(span.from, min, max) || !allowed(span.to, min, max)} onClick={() => onDone(span)}>{p.name}</button>
          })}
        </div>
        {!required && <button type="button" className={quick} disabled={!draft.from} onClick={() => onDone(null)}>{words.clearDate}</button>}
      </div>
    </>
  )
}

type CalendarProps = { value: Span; range?: boolean; now: string; min?: string; max?: string; onPick: (day: string) => void }

/** One month. Pressing its name swaps in the twelve months of the year. */
function Calendar({ value, range, now, min, max, onPick }: CalendarProps) {
  const words = useWords()
  const [cursor, setCursor] = useState(within(value.to ?? value.from ?? now, min, max))
  const [far, setFar] = useState(false)
  const [over, setOver] = useState<string | null>(null)
  const [turn, setTurn] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const follow = useRef(false)
  const month = firstOf(cursor)

  /** Moves the cursor, never past the limits. The month in view is always the cursor's month. */
  function move(to: string, focus = false) {
    const next = within(to, min, max)
    follow.current = focus
    setTurn(Math.sign(firstOf(next).localeCompare(month)))
    setCursor(next)
  }

  useEffect(() => {
    if (!follow.current) return
    follow.current = false
    box.current?.querySelector<HTMLElement>(far ? "[data-month][aria-pressed='true']" : `[data-day="${cursor}"]`)?.focus()
  }, [cursor, far])

  function onKeyDown(event: KeyboardEvent) {
    const back = (weekday(cursor) - words.weekStartsOn + 7) % 7
    const steps: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -back),
      End: () => addDays(cursor, 6 - back),
      PageUp: () => addMonths(cursor, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(cursor, event.shiftKey ? 12 : 1),
    }
    if (!steps[event.key]) return
    event.preventDefault()
    const next = within(steps[event.key](), min, max)
    setOver(next)
    move(next, true)
  }

  // While the last day is still open, the range follows the pointer or the arrow keys.
  const end = range && value.from && !value.to ? over : value.to
  const [from, to] = value.from && end && end < value.from ? [end, value.from] : [value.from, end]

  const step = far ? 12 : 1
  const edge = far ? 4 : 7
  const before = !min || (far ? month.slice(0, 4) : month).slice(0, edge) > min.slice(0, edge)
  const after = !max || month.slice(0, edge) < max.slice(0, edge)
  const name = far ? month.slice(0, 4) : say(month, words.locale, MONTH)

  return (
    <div ref={box} onPointerLeave={() => setOver(null)}>
      <div className="flex items-center justify-between">
        <IconButton aria-label={far ? words.previousYear : words.previousMonth} disabled={!before} onClick={() => move(addMonths(cursor, -step))}><ChevronLeft aria-hidden /></IconButton>
        <button
          type="button"
          aria-expanded={far}
          onClick={() => { follow.current = !far; setFar(!far) }}
          className={cn(press, "group/name flex h-10 cursor-pointer items-center gap-1 rounded-control px-3 font-semibold outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring")}
        >
          <span aria-live="polite">
            <span key={name} className="block transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{name}</span>
          </span>
          <ChevronDown aria-hidden className="size-4 text-muted-foreground transition-transform duration-350 ease-spring group-aria-expanded/name:rotate-180 motion-reduce:transition-none" />
        </button>
        <IconButton aria-label={far ? words.nextYear : words.nextMonth} disabled={!after} onClick={() => move(addMonths(cursor, step))}><ChevronRight aria-hidden /></IconButton>
      </div>
      {/* Always seven rows tall, so nothing below moves between months. */}
      <div className="h-70">
        {far
          ? <Months month={month} now={now} min={min} max={max} onPick={(to) => { setFar(false); move(to, true) }} />
          : <Days key={month} {...{ month, cursor, now, from, to, min, max, turn, onKeyDown }} onOver={setOver} onPick={(day) => { setOver(null); move(day); onPick(day) }} />}
      </div>
    </div>
  )
}

function Months({ month, now, min, max, onPick }: { month: string; now: string; min?: string; max?: string; onPick: (month: string) => void }) {
  const { locale } = useWords()
  const year = month.slice(0, 4)
  return (
    <div role="group" aria-label={year} className="grid h-full grid-cols-3 gap-1 pt-2 transition duration-300 ease-pop starting:scale-90 starting:opacity-0 motion-reduce:transition-none">
      {Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}-01`).map((first) => (
        <button
          key={first}
          type="button"
          data-month={first}
          aria-pressed={first === month}
          aria-current={first === firstOf(now) ? "date" : undefined}
          aria-label={say(first, locale, MONTH)}
          disabled={(!!max && first > max) || (!!min && first.slice(0, 7) < min.slice(0, 7))}
          onClick={() => onPick(first)}
          className={cn(press, "cursor-pointer rounded-control outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-muted aria-pressed:font-semibold")}
        >
          {say(first, locale, { month: "short" })}
        </button>
      ))}
    </div>
  )
}

type DaysProps = {
  month: string; cursor: string; now: string; from: string | null; to: string | null; min?: string; max?: string
  /** Which side the month slides in from. */
  turn: number
  onPick: (day: string) => void; onOver: (day: string) => void; onKeyDown: (event: KeyboardEvent) => void
}

const WEEK = [0, 1, 2, 3, 4, 5, 6]

function Days({ month, cursor, now, from, to, min, max, turn, onPick, onOver, onKeyDown }: DaysProps) {
  const { locale, weekStartsOn } = useWords()
  const start = addDays(month, -((weekday(month) - weekStartsOn + 7) % 7))
  return (
    <div
      role="grid"
      aria-label={say(month, locale, MONTH)}
      onKeyDown={onKeyDown}
      style={{ "--side": turn } as CSSProperties}
      className="transition duration-300 ease-pop starting:translate-x-[calc(var(--side)*1.5rem)] starting:opacity-0 motion-reduce:transition-none"
    >
      <div role="row" className="flex">
        {WEEK.map((d) => <span key={d} role="columnheader" aria-label={say(addDays(start, d), locale, { weekday: "long" })} className="grid size-10 place-items-center text-xs text-muted-foreground">{say(addDays(start, d), locale, { weekday: "short" })}</span>)}
      </div>
      {[0, 1, 2, 3, 4, 5].map((w) => (
        <div key={w} role="row" className="flex">
          {WEEK.map((d) => {
            const day = addDays(start, w * 7 + d)
            const away = day.slice(0, 7) !== month.slice(0, 7)
            const edge = day === from || day === to
            const inside = !!from && !!to && from !== to && day >= from && day <= to
            return (
              <div
                key={d}
                role="gridcell"
                aria-selected={edge || inside}
                className={cn("transition-colors duration-150 motion-reduce:transition-none", inside && "bg-muted", inside && (day === from || d === 0) && "rounded-l-control", inside && (day === to || d === 6) && "rounded-r-control")}
              >
                <button
                  type="button"
                  data-day={away ? undefined : day}
                  tabIndex={day === cursor ? 0 : -1}
                  disabled={!allowed(day, min, max)}
                  aria-label={say(day, locale, DAY_LONG)}
                  aria-current={day === now ? "date" : undefined}
                  onClick={() => onPick(day)}
                  onPointerEnter={() => onOver(day)}
                  className={cn(
                    press,
                    "relative isolate grid size-10 cursor-pointer place-items-center rounded-control tabular-nums outline-none focus-visible:z-1 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
                    away && "text-muted-foreground",
                    edge ? "font-semibold text-signal-foreground" : "hover:bg-accent",
                  )}
                >
                  {edge && <span aria-hidden className="absolute inset-0 -z-1 rounded-control bg-signal transition duration-350 ease-spring starting:scale-50 starting:opacity-0 motion-reduce:transition-none" />}
                  {Number(day.slice(8))}
                  {day === now && <span aria-hidden className={cn("absolute bottom-1.5 h-0.5 w-3 rounded-sm", edge ? "bg-signal-foreground" : "bg-signal")} />}
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
