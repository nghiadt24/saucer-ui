import { CloudOff, Repeat2, RotateCcw, Trash2 } from "lucide-react"
import { useEffect, useRef } from "react"
import { ActionMenu, type MenuAction } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { EmptyState } from "@/components/empty-state/empty-state"
import { Loading } from "@/components/loading/loading"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import type { Run } from "./image"
import { Tile } from "./picture-tile"
import type { ImageState } from "./use-image-screen"

const readyOf = (run: Run) => run.pictures.filter((p) => p.state === "done").length
const isMaking = (run: Run) => run.pictures.some((p) => p.state === "making")
/** Name of a run: the shape and number of images, or how many are done while generating. */
const lineOf = ({ text }: ImageState, run: Run) => (isMaking(run) ? text.progress(readyOf(run), run.pictures.length) : `${text.ratios[run.look.ratio]}, ${text.images(run.pictures.length)}`)

function runActions(state: ImageState, run: Run): MenuAction[] {
  const { text } = state
  return [
    { id: "reuse", name: text.reuse, icon: <Repeat2 />, onSelect: () => state.reuse(run) },
    { id: "remove", name: text.removeRun, icon: <Trash2 />, danger: true, warning: text.removeRunWarning, onSelect: () => state.removeRun(run) },
  ]
}

export function Wall({ state }: { state: ImageState }) {
  const { text, runs, status, welcome } = state
  const { list, drop } = usePresence(runs)
  if (!runs.length && status === "ready") return (
    <div className="mx-auto flex min-h-3/4 max-w-xl flex-col items-center justify-center gap-6 p-6"><h1 className="text-center text-2xl font-semibold text-balance">{welcome.title}</h1><Ideas state={state} /></div>
  )
  return (
    <div className="px-3 py-3 sm:px-6 sm:py-5">
      <h1 className="sr-only">{text.history}</h1>
      <ul>{list.map(({ item, entering, leaving }) => <Row key={item.id} state={state} run={item} entering={entering} leaving={leaving} onGone={() => drop(item.id)} />)}</ul>
      {status === "failed" ? <LoadFailed state={state} /> : <Loading loading={status === "loading"} label={text.loading} shape="photo" count={6}>{null}</Loading>}
    </div>
  )
}

/** A new run opens at the top and older runs drift down. */
function Row({ state, run, entering, leaving, onGone }: { state: ImageState; run: Run; entering: boolean; leaving: boolean; onGone: () => void }) {
  const gone = useRef(onGone)
  useEffect(() => { gone.current = onGone })
  useEffect(() => { if (!leaving) return; const timer = setTimeout(() => gone.current(), 340); return () => clearTimeout(timer) }, [leaving])
  const flat = run.look.ratio === "16:9" || run.look.ratio === "4:3"
  return (
    <li inert={leaving} className={cn("grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-420 ease-soft motion-reduce:transition-none", entering && "starting:grid-rows-[0fr] starting:opacity-0", leaving && "grid-rows-[0fr] opacity-0 duration-320")}>
      <div className="-m-1.5 min-h-0 overflow-clip p-1.5">
        <div className="flex items-start gap-2 pb-2">
          <div className="min-w-0 flex-1 pt-1.5"><h2 className="line-clamp-2 font-medium text-pretty wrap-break-word">{run.prompt}</h2><p className="text-sm text-muted-foreground tabular-nums">{lineOf(state, run)}</p></div>
          {isMaking(run) && <Button onClick={() => state.onStop(run.id)}>{state.text.stop}</Button>}
          <ActionMenu label={run.prompt} actions={runActions(state, run)} />
        </div>
        <ul className={cn("grid grid-cols-2 gap-2 pb-10", !flat && "sm:grid-cols-4")}>
          {run.pictures.map((p, i) => <li key={p.id} style={{ transitionDelay: `${i * 50}ms` }} className="transition duration-420 ease-pop starting:scale-94 starting:opacity-0 motion-reduce:transition-none"><Tile state={state} run={run} picture={p} onOpen={() => state.setSpot({ run: run.id, picture: p.id })} /></li>)}
        </ul>
      </div>
    </li>
  )
}

function Ideas({ state }: { state: ImageState }) {
  const { welcome, setValue, toPrompt, locked } = state
  if (!welcome.ideas?.length || locked) return null
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {welcome.ideas.map((idea, i) => <li key={idea} style={{ transitionDelay: `${i * 60}ms` }} className="max-w-full transition duration-420 ease-pop starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none"><Button onClick={() => { setValue(idea); toPrompt() }} className="h-auto min-h-10 max-w-full py-2 text-start whitespace-normal">{idea}</Button></li>)}
    </ul>
  )
}

/** New images can still be generated, because the composer is not inside this block. */
function LoadFailed({ state }: { state: ImageState }) {
  const words = useWords()
  return <EmptyState icon={<CloudOff />} title={state.text.loadFailed} note={state.text.checkConnection} actions={[{ id: "again", name: words.retry, icon: <RotateCcw />, onSelect: () => state.onRetry?.() }]} />
}
