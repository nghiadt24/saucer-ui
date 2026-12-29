import { CloudOff, RotateCcw } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { Chart, DonutChart, StatChart, type ChartFormat } from "@/components/chart/chart"
import { DateRangePicker, type DateRangePickerProps } from "@/components/date-picker/date-picker"
import type { DateRange } from "@/components/date-picker/dates"
import { EmptyState, type EmptyStateProps } from "@/components/empty-state/empty-state"
import { Table } from "@/components/table/table"
import { useShake } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { change, type Block, type Metric, type Split, type Top, type Trend } from "./dashboard"
import { en, type DashboardText } from "./text"

export type DashboardScreenProps = {
  /** The name of each point, in order. Every chart shares them. */
  labels: string[]
  /** Up to four read best. Leave out a block and it is not on the page. */
  metrics?: Metric[]
  trend?: Trend
  split?: Split
  top?: Top
  /** The period on show. Null while it is not known yet. */
  range?: DateRange | null
  /** Without it there is no period to pick. */
  onRange?: (range: DateRange) => void
  /** The first and the last day that can be picked, as "2027-01-05". */
  min?: string
  max?: string
  presets?: DateRangePickerProps["presets"]
  /** The last point is today, which is still running. */
  running?: boolean
  /** A new period is on its way. The old numbers stay, dimmed. */
  busy?: boolean
  /** The blocks that did not load. The others keep working. */
  failed?: Block[]
  /** Loads one block again. Return a promise and the button waits for it. */
  onRetry?: (block: Block) => unknown
  /** For an account with no numbers yet: the first thing to do, in place of a page of zeros. */
  empty?: EmptyStateProps
  text?: Partial<DashboardText>
}

const columns = ["", "", "@3xl:grid-cols-2", "@3xl:grid-cols-3", "@3xl:grid-cols-4", "@3xl:grid-cols-3", "@3xl:grid-cols-3"]

/** Everything at a glance: the numbers, how they moved, how they split up and who comes first. Place it in a frame with a height. */
export function DashboardScreen({ labels, metrics, trend, split, top, range, onRange, min, max, presets, running = false, busy, failed = [], onRetry, empty, text: own }: DashboardScreenProps) {
  const text = { ...en, ...own }
  const words = useWords()
  const used = (Object.entries({ metrics, trend, split, top }) as [Block, unknown][]).filter(([, given]) => given).map(([id]) => id)
  const down = !!used.length && used.every((id) => failed.includes(id))
  const block = (id: Block, title: string, body: ReactNode) => (failed.includes(id) ? <Failed title={title} note={text.failed[id]} onRetry={onRetry && (() => onRetry(id))} /> : body)
  return (
    <div className="h-full overflow-y-auto p-4 sm:p-8">
      <div className="@container mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-5">
          <h1 className="flex-1 text-2xl font-semibold">{text.title}</h1>
          {!empty && !down && running && <p className="text-sm text-muted-foreground">{text.running}</p>}
          {!empty && onRange && <DateRangePicker label={text.period} value={range ?? null} min={min} max={max} presets={presets} disabled={!range} required onValueChange={(next) => next && onRange(next)} className="-mx-3" />}
        </header>
        {empty ? <div className="py-10"><EmptyState {...empty} /></div> : down ? (
          <div role="alert" className="py-10"><EmptyState title={text.allFailed} note={text.checkConnection} icon={<CloudOff />} actions={onRetry && [{ id: "retry", name: words.retry, icon: <RotateCcw />, onSelect: () => void Promise.allSettled(used.map(async (id) => onRetry(id))) }]} /></div>
        ) : (
          <div aria-busy={busy || undefined} className={cn("flex flex-col gap-4 transition-opacity duration-300 ease-soft motion-reduce:transition-none", busy && "opacity-50")}>
            {metrics && block("metrics", text.numbers, (
              <div className={cn("grid grid-cols-1 gap-3 @xs:grid-cols-2 @3xl:gap-4", columns[metrics.length] ?? "@3xl:grid-cols-4")}>
                {metrics.map((m) => (
                  // In pairs, a last one without a partner takes the whole row.
                  <StatChart key={m.id} title={m.name} labels={labels} values={m.values ?? []} loading={!m.values} whole={m.whole ?? "sum"} format={m.format} change={change(m, running, text, words.locale)} className="@xs:last:odd:col-span-2 @3xl:last:odd:col-span-1" />
                ))}
              </div>
            ))}
            {(trend || split) && (
              <div className={cn("grid gap-4", trend && split && "@5xl:grid-cols-2")}>
                {trend && block("trend", trend.title, <Chart title={trend.title} kind={trend.kind} labels={labels} series={trend.series ?? []} loading={!trend.series} whole={trend.whole} format={trend.format} />)}
                {split && block("split", split.title, <DonutChart title={split.title} parts={split.parts ?? []} loading={!split.parts} format={split.format} className="*:h-full" />)}
              </div>
            )}
            {top && block("top", top.title, <TopList top={top} text={text} />)}
          </div>
        )}
      </div>
    </div>
  )
}

function TopList({ top, text }: { top: Top; text: DashboardText }) {
  const { locale } = useWords()
  const write = (value: number, format: ChartFormat = { maximumFractionDigits: 1 }) => (typeof format === "function" ? format(value) : value.toLocaleString(locale, format))
  const [name, value] = top.columns
  return (
    <section aria-label={top.title}>
      <h2 className="pt-2 pb-3 font-semibold">{top.title}</h2>
      <Table
        label={top.title} rows={top.rows ?? []} loading={!top.rows} empty={<p className="text-sm text-muted-foreground">{text.noRows}</p>}
        columns={[
          { id: "name", name, cell: (r) => (
            <span className="flex min-w-0 items-center gap-3">
              {top.faces && <Avatar name={r.name} src={r.src} size="small" />}
              {r.href ? <a href={r.href} className="truncate rounded-lg font-medium underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring">{r.name}</a> : <span className="truncate">{r.name}</span>}
            </span>
          ) },
          ...(top.total ? [{ id: "share", name: text.share, width: 6, end: true, roomy: true, cell: (r: { value: number }) => <span className="text-muted-foreground tabular-nums">{write(r.value / top.total!, { style: "percent", maximumFractionDigits: 0 })}</span> }] : []),
          { id: "value", name: value, width: 8, end: true, cell: (r) => <span className="font-medium tabular-nums">{write(r.value, top.format)}</span> },
        ]}
      />
    </section>
  )
}

/** One block failed. It says so in its own place, so the rest of the page can still be read. */
function Failed({ title, note, onRetry }: { title: string; note: string; onRetry?: () => unknown }) {
  const words = useWords()
  const box = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [again, setAgain] = useState(false)
  useShake(box, again)
  const retry = async () => {
    setBusy(true)
    setAgain(false)
    try { await onRetry?.() } catch { setAgain(true) }
    setBusy(false)
  }
  return (
    <section aria-label={title} className="flex min-w-0 flex-col rounded-field border bg-card p-5 text-card-foreground shadow-1">
      <h2 className="font-medium text-muted-foreground">{title}</h2>
      <div ref={box} role="alert" className="flex min-h-30 flex-1 flex-col items-center justify-center gap-3 text-center text-sm">
        <p className="flex items-center gap-2 text-pretty"><CloudOff aria-hidden className="size-4 shrink-0 text-muted-foreground" />{note}</p>
        {onRetry && <Button busy={busy} onClick={retry}>{words.retry}</Button>}
      </div>
    </section>
  )
}
