import { Dialog } from "@base-ui/react/dialog"
import { Check, ChevronLeft, ChevronRight, Download, ImagePlus, Repeat2, Trash2, X } from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { Reveal } from "@/lib/reveal"
import { useThemeContainer } from "@/lib/use-theme-container"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { aspect, wideness, type Picture, type Run } from "./image"
import { Missed, Photo, Waiting } from "./picture-tile"
import type { ImageState } from "./use-image-screen"

/** View one image full screen and read the whole prompt. Left and right arrows move to other images in the same run. */
export function Viewer({ state }: { state: ImageState }) {
  const words = useWords()
  const [container, findContainer] = useThemeContainer()
  const { run, picture, setSpot } = state
  // On close, the last image stays until the dialog has fully faded.
  const [last, setLast] = useState<{ run: Run; picture: Picture }>()
  if (run && picture && (last?.run !== run || last.picture !== picture)) setLast({ run, picture })
  const open = !!run && !!picture
  // After picking "Make more like this", focus moves to the composer on close, not back to the image slot.
  const writing = useRef(false)
  const close = () => setSpot(run ? { run: run.id } : null)
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && close()}>
      <span hidden ref={findContainer} />
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-300 ease-soft data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup finalFocus={() => { const go = writing.current; writing.current = false; return go ? state.findPrompt() : true }} className="fixed inset-2 z-50 mx-auto max-w-6xl rounded-tray shadow-2 outline-none transition-[opacity,scale,translate] duration-380 ease-pop data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:translate-y-8 data-starting-style:scale-92 data-starting-style:opacity-0 motion-reduce:transition-none sm:inset-6">
          {last && (
            <PictureView
              state={state} run={last.run} picture={last.picture} onLeave={() => { writing.current = true; close() }} onMove={(id) => setSpot({ run: last.run.id, picture: id })}
              head={
                <div className="flex shrink-0 items-start gap-2 pt-2 pr-2 pl-4">
                  <Dialog.Title className="max-h-24 min-w-0 flex-1 overflow-y-auto pt-2 font-medium text-pretty wrap-break-word">{last.run.prompt}</Dialog.Title>
                  <Dialog.Close render={<IconButton aria-label={words.close} className="cursor-pointer"><X aria-hidden /></IconButton>} />
                </div>
              }
            />
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** A large image on the sheet, with the image actions on the tray. */
function PictureView({ state, run, picture, head, onMove, onLeave }: { state: ImageState; run: Run; picture: Picture; head: ReactNode; onMove: (picture: string) => void; onLeave: () => void }) {
  const { text } = state
  const at = run.pictures.indexOf(picture)
  const step = (by: number) => { const to = run.pictures[at + by]; if (to) onMove(to.id) }
  const done = picture.state === "done"
  const words = useWords()
  const note = state.note?.picture === picture.id ? state.note : undefined
  const got = !!note && !note.again
  return (
    <section aria-label={run.prompt} onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1) }} className="flex h-full min-h-0 flex-col rounded-tray border bg-muted p-1">
      <div className="flex min-h-0 flex-1 flex-col rounded-field bg-card text-card-foreground shadow-1">
        {head}
        {/* The image is as large as possible at the right shape. The frame is measured from the real free space. */}
        <div className="@container-size grid min-h-0 flex-1 place-items-center m-3">
          <div key={picture.id} style={{ width: `min(100cqw, calc(100cqh * ${wideness(run.look.ratio)}))` }} className={cn("overflow-clip rounded-control transition duration-420 ease-pop starting:scale-94 starting:opacity-0 motion-reduce:transition-none", aspect[run.look.ratio], !done && "border bg-muted")}>
            {done ? <Photo src={picture.src} alt={run.prompt} broken={text.broken} /> : picture.state === "making" ? <div className="grid size-full place-items-center"><Waiting text={text.making(at + 1)} progress={picture.progress} /></div> : <Missed state={state} run={run} picture={picture} />}
          </div>
        </div>
      </div>
      <Reveal open={!!note?.again}>
        <div role="alert" className="flex items-center gap-3 pt-1 pl-3">
          <p className="min-w-0 flex-1 text-sm text-pretty"><span className="font-medium text-destructive">{note?.line}</span> <span className="text-muted-foreground">{text.checkConnection}</span></p>
          <Button onClick={note?.again}>{words.retry}</Button>
        </div>
      </Reveal>
      <div className="flex shrink-0 items-center gap-1 pt-1">
        {run.pictures.length > 1 && (
          <>
            <IconButton aria-label={text.previous} disabled={at === 0} onClick={() => step(-1)} className="cursor-pointer"><ChevronLeft aria-hidden /></IconButton>
            <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">{text.place(at + 1, run.pictures.length)}</span>
            <IconButton aria-label={text.next} disabled={at === run.pictures.length - 1} onClick={() => step(1)} className="cursor-pointer"><ChevronRight aria-hidden /></IconButton>
          </>
        )}
        <span className="flex-1" />
        <ActionMenu label={text.place(at + 1, run.pictures.length)} actions={[
          { id: "follow", name: text.follow, icon: <ImagePlus />, disabled: !done || state.locked, onSelect: () => { onLeave(); state.follow(run, picture) } },
          { id: "reuse", name: text.reuse, icon: <Repeat2 />, onSelect: () => { onLeave(); state.reuse(run) } },
          { id: "remove", name: text.remove, icon: <Trash2 />, danger: true, warning: text.removeWarning, disabled: picture.state === "making", onSelect: () => state.remove(run, picture) },
        ]} />
        <Button disabled={!done} onClick={() => state.download(picture, run)}>
          <span key={String(got)} className="inline-flex items-center gap-2 transition duration-320 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{got ? <Check aria-hidden className="size-4.5" /> : <Download aria-hidden className="size-4.5" />}{got ? text.downloaded : text.download}</span>
        </Button>
        <span role="status" className="sr-only">{!state.note?.again && state.note?.line}</span>
      </div>
    </section>
  )
}
