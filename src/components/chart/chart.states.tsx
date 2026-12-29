import { useState, type ComponentType } from "react"
import { Button } from "@/components/button/button"
import { DonutChart, StatChart, type ChartProps, type ChartSeries } from "./chart"

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 })
const wave = (n: number, base: number, swing: number, grow: number, seed: number) =>
  Array.from({ length: n }, (_, i) => Math.round(base + grow * i + swing * Math.sin(i * 0.9 + seed) + swing * 0.6 * Math.sin(i * 2.3 + seed * 2)))

const days = Array.from({ length: 30 }, (_, i) => `Dec ${i + 1}`)
const runs: ChartSeries[] = [
  { id: "chat", name: "Chat", values: wave(30, 2400, 260, 62, 1) },
  { id: "image", name: "Images", values: wave(30, 1500, 210, 18, 3) },
  { id: "voice", name: "Voice", values: wave(30, 520, 90, 22, 5) },
]
const other: ChartSeries[] = [
  { id: "chat", name: "Chat", values: wave(30, 3900, 300, -48, 4) },
  { id: "image", name: "Images", values: wave(30, 900, 160, 66, 2) },
  { id: "voice", name: "Voice", values: wave(30, 700, 110, 6, 1) },
]
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const plans: ChartSeries[] = [
  { id: "new", name: "New", values: [42, 48, 51, 47, 60, 66, 71, 69, 82, 88, 94, 103] },
  { id: "left", name: "Left", values: [12, 14, 11, 19, 16, 15, 22, 18, 17, 24, 21, 19] },
]
const cost = [
  { id: "a", name: "Opus", value: 1240 }, { id: "b", name: "Sonnet", value: 860 }, { id: "c", name: "Image model", value: 510 },
  { id: "d", name: "Haiku", value: 190 }, { id: "e", name: "Embeddings", value: 64 }, { id: "f", name: "Speech", value: 41 },
]
const holes: ChartSeries[] = [{ id: "s", name: "Requests", values: [12, 18, 15, null, null, 22, null, 30, 26, 31, 28, 35] }]
const profit: ChartSeries[] = [{ id: "p", name: "Profit", values: [-1800, -900, -1200, 400, 900, -300, 1500, 2100, 1900, 2600, 3100, 2800] }]
const long: ChartSeries[] = [{ id: "l", name: "Latency", values: Array.from({ length: 4000 }, (_, i) => Math.round(240 + 80 * Math.sin(i / 300) + 60 * Math.sin(i * 1.7) * Math.sin(i / 90) + (i % 611 === 0 ? 420 : 0))) }]


export const states: { name: string; props: ChartProps }[] = [
  { name: "Holes, three months with no data", props: { title: "Requests", labels: months, series: holes } },
  { name: "Below zero", props: { kind: "bar", title: "Profit", labels: months, series: profit, format: money } },
  { name: "4,000 points", props: { title: "Latency", labels: Array.from({ length: 4000 }, (_, i) => `${i + 1}`), series: long, whole: "average", format: (n) => `${Math.round(n)} ms` } },
  { name: "One point", props: { title: "Signups", labels: ["Today"], series: [{ id: "x", name: "Signups", values: [3] }], whole: "last" } },
  { name: "Waiting", props: { title: "New and lost customers", labels: [], series: [], loading: true } },
  { name: "Empty", props: { title: "Runs", labels: [], series: [] } },
]

export function Live({ component: Chart }: { component: ComponentType<ChartProps> }) {
  const [later, setLater] = useState(false)
  const [loading, setLoading] = useState(true)
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatChart title="Revenue" whole="sum" labels={days} values={wave(30, 820, 90, 21, 2)} format={money} change={{ text: "12% on last month", up: true, good: true }} />
        <StatChart title="Cost per run" labels={days} values={wave(30, 38, 4, 0.5, 6).map((v) => v / 1000)} format={(n) => `$${n.toFixed(3)}`} change={{ text: "8% on last month", up: true, good: false }} />
      </div>
      <Chart title="Runs" labels={days} series={later ? other : runs} change={{ text: "18% on last month", up: true, good: true }} />
      <div className="flex flex-wrap gap-2"><Button onClick={() => setLater(!later)}>Swap the numbers</Button><Button onClick={() => setLoading(!loading)}>Load the visits</Button></div>
      <StatChart title="Visits" labels={days} values={loading ? [] : wave(30, 400, 60, 3, 9)} loading={loading} />
      <Chart kind="bar" title="New and lost customers" labels={months} series={plans} />
      <DonutChart title="Cost by model" parts={cost} format={money} />
    </div>
  )
}
