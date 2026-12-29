import { TrendingDown, TrendingUp } from "lucide-react"
import { memo, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { add, arc, bar, between, known, reach, steps, still, trace, useSlide, useWidth, type Value } from "./plot"

export type ChartSeries = {
  id: string
  name: string
  /** One value per label, in the same order. Null means nothing was measured, and leaves a hole. */
  values: (number | null)[]
}

export type ChartPart = { id: string; name: string; value: number }

export type ChartChange = {
  /** Such as "12% on last month". */
  text: string
  up: boolean
  /** Whether this is good news. Costs that go up are not. Leave it out for no colour. */
  good?: boolean
}

export type ChartFormat = ((value: number) => string) | Intl.NumberFormatOptions

export type ChartProps = {
  title: string
  kind?: "line" | "bar"
  /** The name of each point, in order. */
  labels: string[]
  series: ChartSeries[]
  /** Writes a value out. Options such as { style: "currency", currency: "USD" } also work from a server component, a function does not. */
  format?: ChartFormat
  /** What the big number says while nobody points: everything added up, the average, or the last value. */
  whole?: "sum" | "average" | "last"
  change?: ChartChange
  loading?: boolean
  /** Shown in place of the picture when there are no values. */
  empty?: ReactNode
  className?: string
}

export type DonutChartProps = {
  title: string
  parts: ChartPart[]
  format?: ChartFormat
  loading?: boolean
  empty?: ReactNode
  className?: string
}

export type StatChartProps = {
  title: string
  labels: string[]
  values: (number | null)[]
  format?: ChartFormat
  /** What the number says while nobody points: the last value, everything added up, or the average. */
  whole?: "sum" | "average" | "last"
  change?: ChartChange
  loading?: boolean
  className?: string
}

const TALL = 200
const TOP = 10
const FOOT = 26
const LOW = 48
const frame = "@container min-w-0 rounded-tray border bg-muted p-1"
const sheet = "rounded-field bg-card p-5 text-card-foreground shadow-1"
const glide = "transition-transform duration-150 ease-soft motion-reduce:transition-none"
const tint = "transition-[color,fill,background-color,opacity,width] duration-300 ease-soft motion-reduce:transition-none"

const overall = (whole: "sum" | "average" | "last", values: Value[]) => (whole === "sum" ? add(values) : whole === "average" ? add(values) / known(values).length : known(values).at(-1))

function useFormat(format: ChartFormat = { maximumFractionDigits: 1 }) {
  const words = useWords()
  const write = typeof format === "function" ? format : (value: number) => value.toLocaleString(words.locale, format)
  return { words, write, read: (value: Value | undefined) => (value == null || !Number.isFinite(value) ? words.noData : write(value)) }
}

/** Which point is being read. A finger that lifts leaves the number up, so it can be read without the hand in the way. */
function useSpot(count: number, find: (x: number) => number) {
  const [spot, setSpot] = useState<number | null>(null)
  const at = spot === null || spot >= count ? null : spot
  const go = (i: number) => setSpot(between(i, 0, count - 1))
  const point = (e: PointerEvent<HTMLElement>) => go(find(e.clientX - e.currentTarget.getBoundingClientRect().left))
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setSpot(null)
    const from = at ?? count - 1
    const to = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: count - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  return {
    at,
    bind: {
      role: "slider", tabIndex: 0, "aria-valuemin": 1, "aria-valuemax": count, "aria-valuenow": (at ?? count - 1) + 1,
      onPointerMove: point, onPointerDown: point, onKeyDown: key, onBlur: () => setSpot(null),
      onPointerLeave: (e: PointerEvent) => { if (e.pointerType === "mouse") setSpot(null) },
      className: "relative cursor-crosshair touch-pan-y rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
    },
  } as const
}

function Head({ title, value, about, change, hush }: { title: string; value: string; about: string; change?: ChartChange; hush?: boolean }) {
  return (
    <header>
      <h3 className="font-medium text-muted-foreground">{title}</h3>
      <p className="flex min-h-10 flex-wrap items-baseline gap-x-3 pt-1">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
        <span className="text-sm text-muted-foreground">{about}</span>
        {/* Hidden while pointing, but it keeps its place so the picture stays still. */}
        {change && <span className={cn("ml-auto self-center", hush && "invisible")}><Change change={change} /></span>}
      </p>
    </header>
  )
}

function Change({ change }: { change: ChartChange }) {
  const Icon = change.up ? TrendingUp : TrendingDown
  return (
    <span className={cn("flex items-center gap-1.5 text-sm font-medium", change.good === undefined ? "text-muted-foreground" : change.good ? "text-success" : "text-destructive")}>
      <Icon aria-hidden className="size-4 shrink-0" />{change.text}
    </span>
  )
}

/** Waiting, or nothing to show. As tall as the real thing, so the page does not jump. */
function Blank({ title, loading, empty, className }: { title: string; loading?: boolean; empty?: ReactNode; className?: string }) {
  const words = useWords()
  return (
    <section aria-label={title} aria-busy={loading || undefined} className={cn(frame, className)}>
      <div className={sheet}>
        <h3 className="font-medium text-muted-foreground">{title}</h3>
        <div className="h-15 pt-2">{loading && <span className="block h-7 w-28 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />}</div>
        <div style={{ height: TALL + FOOT }} className="flex items-end justify-between gap-2">
          {loading
            ? [38, 52, 44, 66, 58, 74, 62, 80, 70, 88, 78, 92].map((h, i) => <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }} className="flex-1 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />)
            : <div className="m-auto text-center text-sm text-muted-foreground">{empty ?? words.noNumbers}</div>}
        </div>
      </div>
    </section>
  )
}

/** The key beside a name: long and blue for the one being followed, short and grey for the rest. */
const Key = ({ on }: { on: boolean }) => <span aria-hidden className={cn("h-0.75 shrink-0 rounded-sm", tint, on ? "w-4 bg-signal" : "w-2 bg-input")} />

function Name({ name, value, on, lit, onPick, onOver, className }: { name: string; value: string; on: boolean; lit: boolean; onPick: () => void; onOver: (over: boolean) => void; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      onPointerEnter={(e) => e.pointerType === "mouse" && onOver(true)}
      onPointerLeave={() => onOver(false)}
      className={cn(press, "flex h-9 min-w-0 items-center gap-2 rounded-control px-3 text-sm outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring active:scale-97 pointer-coarse:h-10", lit ? "font-medium text-foreground" : "text-muted-foreground", className)}
    >
      <Key on={lit} />
      <span className="truncate">{name}</span>
      <span className="tabular-nums">{value}</span>
    </button>
  )
}

/** Marks draw themselves in from the left, once. */
function Marks({ width, height, wipe, children }: { width: number; height: number; wipe: boolean; children: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    if (wipe && !still()) ref.current?.animate({ clipPath: ["inset(-12px 100% -12px -12px)", "inset(-12px)"] }, { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
  }, [wipe])
  return <svg ref={ref} aria-hidden width={width} height={height} className="pointer-events-none absolute top-0 left-0 overflow-visible">{children}</svg>
}

const Line = memo(function Line({ line, area, alone, on }: ReturnType<typeof trace> & { on: boolean }) {
  return (
    <g className={cn(tint, on ? "text-signal" : "text-input/70")}>
      <path d={area} className={cn("fill-current", tint)} opacity={on ? 0.09 : 0} />
      <path d={line} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-current" />
      {alone.map(([x, y]) => <circle key={x} cx={x} cy={y} r={4} className="fill-current" />)}
    </g>
  )
})

function Bar({ path, zero, order, className }: { path: string; zero: number; order: number; className: string }) {
  const ref = useRef<SVGPathElement>(null)
  const first = useRef(order)
  useLayoutEffect(() => {
    if (!still()) ref.current?.animate({ scale: ["1 0", "1 1"] }, { duration: 520, delay: Math.min(first.current * 22, 400), easing: "cubic-bezier(0.3, 1.3, 0.5, 1)", fill: "backwards" })
  }, [])
  return <path ref={ref} d={path} style={{ transformOrigin: `0 ${zero}px` }} className={className} />
}

/** Lines or bars over time. One series at a time is blue and speaks in the big number. The others stay grey. */
export function Chart(props: ChartProps) {
  const { title, labels, series, loading, empty, className } = props
  if (loading || !labels.length || !series.some((s) => known(s.values).length)) return <Blank title={title} loading={loading} empty={empty} className={className} />
  return <Plot {...props} />
}

function Plot({ title, kind = "line", labels, series, format, whole = "sum", change, className }: ChartProps) {
  const { words, write, read } = useFormat(format)
  const [ref, width] = useWidth()
  const [chosen, setChosen] = useState("")
  const [over, setOver] = useState<string | null>(null)
  const picked = series.find((s) => s.id === chosen) ?? series[0]
  const lead = series.find((s) => s.id === over) ?? picked
  const bars = kind === "bar", n = labels.length

  const ticks = useMemo(() => steps(series.flatMap((s) => s.values)), [series])
  const short = (v: number) => v.toLocaleString(words.locale, { notation: reach(ticks).some((t) => Math.abs(t) >= 1e4) ? "compact" : "standard", maximumFractionDigits: 2 })
  const left = Math.max(...ticks.map((t) => short(t).length)) * 7 + 14
  const inner = Math.max(1, width - left - 8), band = inner / n
  const x = (i: number) => (bars ? left + band * (i + 0.5) : left + (n > 1 ? (inner * i) / (n - 1) : inner / 2))
  const { at, bind } = useSpot(n, (px) => (bars ? Math.floor((px - left) / band) : Math.round(((px - left) / inner) * (n - 1))))

  // The scale slides together with the values, so nothing jumps when the numbers change.
  const target = useMemo(() => [ticks[0], ticks.at(-1)!, ...series.flatMap((s) => Array.from({ length: n }, (_, i) => s.values[i] ?? 0))], [ticks, series, n])
  const now = useSlide(target)
  const y = (v: number) => TOP + (TALL - TOP) * (1 - (v - now[0]) / (now[1] - now[0]))
  const zero = y(0)
  const drawn = useMemo(() => {
    const across = (i: number) => left + (n > 1 ? (inner * i) / (n - 1) : inner / 2)
    const down = (v: number) => TOP + (TALL - TOP) * (1 - (v - now[0]) / (now[1] - now[0]))
    return bars ? [] : series.map((s, k) => trace(Array.from({ length: n }, (_, i) => (s.values[i] == null ? null : now[2 + k * n + i])), across, down, down(0)))
  }, [bars, series, now, n, left, inner])

  const value = (s: ChartSeries) => read(at === null ? overall(whole, s.values) : s.values[at])
  const when = at !== null ? labels[at] : whole === "sum" ? words.inTotal : whole === "average" ? words.onAverage : words.latest
  const say = (i: number) => `${labels[i]}: ${series.map((s) => `${s.name} ${read(s.values[i])}`).join(", ")}`
  const thick = Math.max(1, Math.min(20, (band * 0.72) / series.length - 2))
  const edge = (thick + 2) * series.length - 2

  return (
    <section aria-label={title} className={cn(frame, series.length > 1 && "pb-0", className)}>
      <div className={sheet}>
        <Head title={title} value={value(lead)} about={series.length > 1 ? `${lead.name}, ${when}` : when} change={change} hush={at !== null} />
        {/* `relative` keeps the hidden table inside. Without it the table makes the page around a scrolling screen taller. */}
        <div ref={ref} className="relative pt-5">
          <div {...bind} aria-label={title} aria-valuetext={say(at ?? n - 1)}>
            <Axes {...{ width, left, ticks, y, x, labels, at, short, room: inner }} />
            <Marks width={width} height={TALL} wipe={!bars}>
              {bars
                ? series.map((s, k) => s.values.slice(0, n).map((v, i) => v !== null && (
                    <Bar key={`${s.id} ${i}`} order={i} zero={zero} path={bar(x(i) - edge / 2 + k * (thick + 2), thick, y(now[2 + k * n + i]), zero)}
                      className={cn(tint, s.id === lead.id ? "fill-signal" : "fill-input/60", at !== null && at !== i && "opacity-35")} />
                  )))
                // The followed line is drawn last, on top of the others.
                : series.map((s, k) => ({ s, k })).sort((a, b) => +(a.s.id === lead.id) - +(b.s.id === lead.id)).map(({ s, k }) => <Line key={s.id} {...drawn[k]} on={s.id === lead.id} />)}
              {!bars && at !== null && (
                <>
                  <line y1={0} y2={TALL} style={{ transform: `translateX(${x(at)}px)` }} className={cn("stroke-input", glide)} />
                  {series.map((s, k) => s.values[at] != null && (
                    <circle key={s.id} r={s.id === lead.id ? 5 : 4} strokeWidth={2} style={{ transform: `translate(${x(at)}px, ${y(now[2 + k * n + at])}px)` }} className={cn("stroke-card", glide, s.id === lead.id ? "fill-signal" : "fill-input")} />
                  ))}
                </>
              )}
            </Marks>
          </div>
          {n <= 120 && (
            <table className="sr-only">
              <caption>{title}</caption>
              <thead><tr><td />{series.map((s) => <th key={s.id} scope="col">{s.name}</th>)}</tr></thead>
              <tbody>{labels.map((label, i) => <tr key={i}><th scope="row">{label}</th>{series.map((s) => <td key={s.id}>{s.values[i] == null ? words.noData : write(s.values[i])}</td>)}</tr>)}</tbody>
            </table>
          )}
        </div>
      </div>
      {series.length > 1 && (
        <div role="group" aria-label={title} className="flex flex-wrap gap-1 p-1.5">
          {series.map((s) => <Name key={s.id} name={s.name} value={value(s)} on={s.id === picked.id} lit={s.id === lead.id} onPick={() => setChosen(s.id)} onOver={(on) => setOver(on ? s.id : null)} />)}
        </div>
      )}
    </section>
  )
}

/** Quiet lines and names behind the marks. The name being read turns dark, and its neighbours make room. */
function Axes({ width, left, ticks, y, x, labels, at, short, room }: { width: number; left: number; ticks: number[]; y: (v: number) => number; x: (i: number) => number; labels: string[]; at: number | null; short: (v: number) => string; room: number }) {
  const longest = useMemo(() => labels.reduce((most, l) => Math.max(most, l.length), 1), [labels])
  const wide = longest * 7 + 18
  const every = Math.max(1, Math.ceil((labels.length * wide) / room))
  const names = labels.flatMap((name, i) => (i % every === 0 ? [{ name, i }] : []))
  if (at !== null && at % every) names.push({ name: labels[at], i: at })
  return (
    <svg aria-hidden width={width} height={TALL + FOOT} className="block overflow-visible text-xs tabular-nums">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={left} x2={width - 8} y1={y(t)} y2={y(t)} className={t === 0 ? "stroke-input/70" : "stroke-border/70"} />
          <text x={left - 10} y={y(t)} dy="0.35em" textAnchor="end" className="fill-muted-foreground">{short(t)}</text>
        </g>
      ))}
      {names.map(({ name, i }) => (
        // A name at the end may not stick out of the frame.
        <text key={i} x={between(x(i), Math.min(width / 2, (name.length * 7) / 2 - 16), Math.max(width / 2, width - (name.length * 7) / 2 + 16))} y={TALL + 20} textAnchor="middle"
          className={cn("transition-[fill,opacity] duration-150 motion-reduce:transition-none", at === i ? "fill-foreground font-medium" : "fill-muted-foreground", at !== null && at !== i && Math.abs(x(at) - x(i)) < wide && "opacity-0")}>
          {name}
        </text>
      ))}
    </svg>
  )
}

/** How a whole splits up. One part at a time is blue and speaks in the big number. */
export function DonutChart({ title, parts, format, loading, empty, className }: DonutChartProps) {
  const { words, write } = useFormat(format)
  const [chosen, setChosen] = useState("")
  const [over, setOver] = useState<string | null>(null)
  const kept = useMemo(() => {
    const sorted = parts.filter((p) => p.value > 0).sort((a, b) => b.value - a.value)
    // Slices past the fifth are too thin to read, so they join into one.
    return sorted.length < 6 ? sorted : [...sorted.slice(0, 4), { id: "saucer-other", name: words.other, value: add(sorted.slice(4).map((p) => p.value)) }]
  }, [parts, words.other])
  const total = add(kept.map((p) => p.value))
  const sizes = useSlide(kept.map((p) => p.value / total))
  if (loading || !kept.length) return <Blank title={title} loading={loading} empty={empty} className={className} />

  const picked = kept.find((p) => p.id === chosen) ?? kept[0]
  const lead = kept.find((p) => p.id === over) ?? picked
  const share = (p: ChartPart) => {
    const part = p.value / total
    return part < 0.01 ? `<${(0.01).toLocaleString(words.locale, { style: "percent" })}` : part.toLocaleString(words.locale, { style: "percent", maximumFractionDigits: 0 })
  }
  return (
    <section aria-label={title} className={cn(frame, className)}>
      <div className={sheet}>
        <Head title={title} value={write(lead.value)} about={`${lead.name}, ${words.shareOf(share(lead), write(total))}`} />
        <div className="flex flex-col items-center gap-x-8 gap-y-4 pt-5 @md:flex-row">
          <svg aria-hidden viewBox="0 0 200 200" className="size-48 shrink-0 overflow-visible" onPointerLeave={() => setOver(null)}>
            {kept.map((p, i) => (
              <path key={p.id} d={arc(100, 64, 92, add(sizes.slice(0, i)), sizes[i], kept.length > 1 ? 3 : 0)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(p.id)} onClick={() => setChosen(p.id)}
                className={cn("origin-center cursor-pointer transition-[fill,scale] duration-300 ease-spring motion-reduce:transition-none", p.id === lead.id ? "scale-105 fill-signal" : "fill-input/50")} />
            ))}
          </svg>
          <ul className="w-full min-w-0 flex-1">
            {kept.map((p) => (
              <li key={p.id}>
                <Name name={p.name} value={share(p)} on={p.id === picked.id} lit={p.id === lead.id} onPick={() => setChosen(p.id)} onOver={(on) => setOver(on ? p.id : null)} className="w-full [&>:last-child]:ml-auto" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** One number with the line that led to it. Pointing at the line reads an earlier value. */
export function StatChart({ title, labels, values, format, whole = "last", change, loading, className }: StatChartProps) {
  const { read } = useFormat(format)
  const [ref, width] = useWidth()
  const n = Math.max(1, labels.length)
  const across = (width - 12) / Math.max(1, n - 1)
  const { at, bind } = useSpot(n, (px) => Math.round((px - 6) / across))
  const x = (i: number) => (n > 1 ? 6 + across * i : width / 2)
  const [low, high] = reach(values, null)
  const y = (v: number) => LOW - 8 - ((LOW - 16) * (v - low)) / (high - low || 1)
  const end = values.slice(0, n).findLastIndex((v) => v !== null)
  const spot = at ?? end, value = values[spot]
  const { line, alone } = trace(values.slice(0, n), x, y, LOW)
  return (
    <section aria-label={title} aria-busy={loading || undefined} className={cn("min-w-0 rounded-field border bg-card p-5 text-card-foreground shadow-1", className)}>
      <h3 className="truncate font-medium text-muted-foreground">{title}</h3>
      {loading ? (
        <><div className="flex h-9 items-center"><span className="h-6 w-24 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" /></div><div className="h-6" /><div className="mt-3 h-12 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" /></>
      ) : (
        <>
          <p className="flex h-9 items-center text-2xl font-semibold tracking-tight tabular-nums">{read(at === null && end >= 0 ? overall(whole, values) : value)}</p>
          <div className="flex h-6 items-center text-sm text-muted-foreground">{at === null ? change && <Change change={change} /> : labels[at]}</div>
          <div ref={ref} className="h-12 pt-3 box-content">
            {end >= 0 && (
              <div {...bind} aria-label={title} aria-valuetext={`${labels[spot]}: ${read(value)}`} style={{ height: LOW }}>
                <Marks width={width} height={LOW} wipe>
                  <path d={line} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-input/70" />
                  {alone.map(([px, py]) => <circle key={px} cx={px} cy={py} r={3} className="fill-input/70" />)}
                  {value != null && <circle r={5} strokeWidth={2} style={{ transform: `translate(${x(spot)}px, ${y(value)}px)` }} className={cn("fill-signal stroke-card", glide)} />}
                </Marks>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
