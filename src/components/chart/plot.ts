import { useEffect, useLayoutEffect, useRef, useState } from "react"

export type Value = number | null
type Dot = [number, number]

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches
export const known = (values: Value[]) => values.filter((v): v is number => v !== null && Number.isFinite(v))
export const add = (values: Value[]) => known(values).reduce((all, v) => all + v, 0)
export const between = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/** The lowest and highest value. Written as a loop, because spreading a very long list breaks. */
export function reach(values: Value[], start: [number, number] | null = [0, 0]) {
  let [low, high] = start ?? [Infinity, -Infinity]
  for (const v of values) if (v !== null && Number.isFinite(v)) { low = Math.min(low, v); high = Math.max(high, v) }
  return low <= high ? [low, high] : [0, 0]
}

/** Round steps that always include zero, so heights can be compared. */
export function steps(values: Value[]) {
  const [low, top] = reach(values), high = low === top ? 1 : top
  const rough = (high - low) / 4, power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= rough)! * power
  const from = Math.floor(low / step + 1e-9), to = Math.ceil(high / step - 1e-9)
  return Array.from({ length: to - from + 1 }, (_, i) => +((from + i) * step).toPrecision(12))
}

/** A smooth line that never rises above or sinks below its own points. */
function smooth(dots: Dot[]) {
  const n = dots.length
  if (n > 300) return "M" + dots.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")
  const slope = dots.slice(1).map((d, i) => (d[1] - dots[i][1]) / (d[0] - dots[i][0]))
  const lean = dots.map((_, i) => {
    if (i === 0) return slope[0]
    if (i === n - 1) return slope[n - 2]
    return slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])
  })
  return dots.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`
    const [px, py] = dots[i - 1], third = (x - px) / 3
    return `C${px + third} ${py + lean[i - 1] * third} ${x - third} ${y - lean[i] * third} ${x} ${y}`
  }).join("")
}

/** Holes split the line. Of thousands of points, only the highest and the lowest per step on screen are drawn, so peaks survive. */
export function trace(values: Value[], x: (i: number) => number, y: (v: number) => number, floor: number) {
  const runs: Dot[][] = [[]]
  values.forEach((v, i) => { if (v === null || !Number.isFinite(v)) runs.push([]); else runs.at(-1)!.push([x(i), y(v)]) })
  const lines = runs.filter((run) => run.length > 1).map((run) => {
    if (run.length < run.at(-1)![0] - run[0][0]) return run
    const kept = new Map<number, [Dot, Dot]>()
    for (const dot of run) {
      const at = Math.floor(dot[0] / 2), [top, low] = kept.get(at) ?? [dot, dot]
      kept.set(at, [dot[1] < top[1] ? dot : top, dot[1] > low[1] ? dot : low])
    }
    return [...kept.values()].flatMap(([a, b]) => (a === b ? [a] : a[0] < b[0] ? [a, b] : [b, a]))
  }).map((run) => ({ path: smooth(run), from: run[0][0], to: run.at(-1)![0] }))
  return {
    line: lines.map((l) => l.path).join(""),
    area: lines.map((l) => `${l.path}L${l.to} ${floor}L${l.from} ${floor}Z`).join(""),
    alone: runs.filter((run) => run.length === 1).map((run) => run[0]),
  }
}

/** A bar with round corners at its end, square on the zero line. */
export function bar(x: number, wide: number, end: number, zero: number) {
  const r = Math.min(4, wide / 2, Math.abs(zero - end)), turn = end + (end <= zero ? r : -r)
  return `M${x} ${zero}V${turn}Q${x} ${end} ${x + r} ${end}H${x + wide - r}Q${x + wide} ${end} ${x + wide} ${turn}V${zero}Z`
}

/** One piece of a ring. Angles go from 0 to 1, starting at the top. */
export function arc(mid: number, inner: number, outer: number, from: number, size: number, gap: number) {
  const to = from + Math.min(size, 0.9999), room = size * 2 * Math.PI * inner
  const space = Math.min(gap, room / 2)
  const p = (r: number, at: number, side: number) => {
    const angle = (at - 0.25) * 2 * Math.PI + (side * space) / 2 / r
    return `${(mid + r * Math.cos(angle)).toFixed(3)} ${(mid + r * Math.sin(angle)).toFixed(3)}`
  }
  const big = to - from > 0.5 ? 1 : 0
  return `M${p(outer, from, 1)}A${outer} ${outer} 0 ${big} 1 ${p(outer, to, -1)}L${p(inner, to, -1)}A${inner} ${inner} 0 ${big} 0 ${p(inner, from, 1)}Z`
}

/** How wide the frame is. The first guess is what a server draws. The frame may arrive later, once loading is over. */
export function useWidth() {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(560)
  useLayoutEffect(() => {
    if (!box) return
    const look = () => { if (box.clientWidth) setWidth(box.clientWidth) }
    look()
    const watch = new ResizeObserver(look)
    watch.observe(box)
    return () => watch.disconnect()
  }, [box])
  return [setBox, width] as const
}

/** Slides from the old numbers to the new ones. A different or a very long list changes at once. */
export function useSlide(target: number[]) {
  const key = target.length > 600 ? "" : target.join()
  const [shown, setShown] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (!key) return
    const goal = key.split(",").map(Number), start = performance.now(), before = from.current
    const jump = still() || before.length !== goal.length || before.join() === key
    let frame = requestAnimationFrame(function step(now) {
      const t = jump ? 1 : between((now - start) / 450, 0, 1), ease = 1 - (1 - t) ** 4
      from.current = t === 1 ? goal : goal.map((v, i) => before[i] + (v - before[i]) * ease)
      setShown(from.current)
      if (t < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [key])
  return key && shown.length === target.length ? shown : target
}
