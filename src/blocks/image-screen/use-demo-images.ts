import { useEffect, useRef, useState } from "react"
import type { ImageScreenProps, Look, Picture, Run } from "./image"

export type DemoImages = {
  runs: Run[]
  /** The image for a prompt. `null` means the prompt was refused. */
  paint: (prompt: string, look: Look) => string[] | null
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** Keeps images in memory and fakes the generating. Replace each function with your API call. `trip` is one round trip to the server. */
export function useDemoImages(content: DemoImages, start = content.runs, trip: (job: string) => Promise<unknown> = () => wait(350), spoil?: (n: number) => boolean) {
  const [runs, setRuns] = useState(start)
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>())
  const spoiled = useRef(new Set<number>())
  useEffect(() => { const all = timers.current; return () => all.forEach(clearInterval) }, [])
  const patch = (run: string, picture: string, next: Partial<Picture>) => setRuns((all) => all.map((r) => (r.id === run ? { ...r, pictures: r.pictures.map((p) => (p.id === picture ? { ...p, ...next } : p)) } : r)))
  const halt = (picture: string) => { clearInterval(timers.current.get(picture)); timers.current.delete(picture) }
  const make = (run: string, picture: string, src: string | undefined, n: number) => {
    let progress = 0
    halt(picture)
    timers.current.set(picture, setInterval(() => {
      progress += 0.05 - n * 0.006
      const end = src === undefined ? 0.3 : spoil?.(n) && !spoiled.current.has(n) ? 0.6 : 1
      if (progress < end) return patch(run, picture, { progress })
      halt(picture)
      if (end === 0.6) spoiled.current.add(n)
      patch(run, picture, end === 1 ? { state: "done", src } : { state: end === 0.3 ? "blocked" : "failed" })
    }, 110))
  }
  const on: Pick<ImageScreenProps, "onCreate" | "onStop" | "onAgain" | "onRemove" | "onRemoveRun" | "onDownload"> = {
    onCreate: async (id, { prompt, look, modelId }) => {
      await trip("create")
      const srcs = content.paint(prompt, look)
      const pictures = Array.from({ length: look.count }, (_, i): Picture => ({ id: `${id}-${i}`, state: "making", progress: 0 }))
      setRuns((all) => [{ id, prompt, look, modelId, pictures }, ...all])
      pictures.forEach((p, i) => make(id, p.id, srcs?.[i % srcs.length], i))
    },
    onStop: (id) => setRuns((all) => all.flatMap((r) => {
      if (r.id !== id) return r
      r.pictures.forEach((p) => halt(p.id))
      const pictures = r.pictures.filter((p) => p.state !== "making")
      return pictures.length ? { ...r, pictures } : []
    })),
    onAgain: (id, picture) => {
      const run = runs.find((r) => r.id === id)
      if (!run) return
      const at = run.pictures.findIndex((p) => p.id === picture)
      const srcs = content.paint(run.prompt, run.look)
      patch(id, picture, { state: "making", progress: 0 })
      make(id, picture, srcs?.[at % srcs.length], at)
    },
    onRemove: async (id, picture) => {
      await trip("remove")
      setRuns((all) => all.flatMap((r) => (r.id !== id ? r : r.pictures.length > 1 ? { ...r, pictures: r.pictures.filter((p) => p.id !== picture) } : [])))
    },
    onRemoveRun: async (id) => { await trip("remove"); setRuns((all) => all.filter((r) => r.id !== id)) },
    onDownload: () => trip("download"),
  }
  return { runs, setRuns, on }
}
