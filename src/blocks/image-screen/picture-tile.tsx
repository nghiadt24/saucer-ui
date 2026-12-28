import { Ban, CloudOff, ImageOff, RotateCcw } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button/button"
import { Progress } from "@/components/progress/progress"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { aspect, type Picture, type Run } from "./image"
import type { ImageState } from "./use-image-screen"

type TileProps = { state: ImageState; run: Run; picture: Picture; onOpen: () => void }

/** One image slot, keeping the right shape from waiting to done so the layout stays still. */
export function Tile({ state, run, picture, onOpen }: TileProps) {
  const { text } = state
  const n = run.pictures.indexOf(picture) + 1
  const box = cn("relative w-full overflow-clip rounded-field", aspect[run.look.ratio])
  if (picture.state === "done") return (
    <button type="button" data-picture={picture.id} aria-label={text.open(n, run.prompt)} onClick={onOpen} className={cn(box, "group block cursor-pointer bg-muted ring-offset-2 ring-offset-background outline-none transition-[scale] duration-340 ease-spring active:scale-97 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none")}>
      <span className="block size-full transition-transform duration-500 ease-soft group-hover:scale-104 motion-reduce:transition-none"><Photo src={picture.src} alt="" broken={text.broken} /></span>
    </button>
  )
  if (picture.state === "making") return <div data-picture={picture.id} className={cn(box, "grid place-items-center border bg-muted")}><Waiting text={text.making(n)} progress={picture.progress} /></div>
  return <div data-picture={picture.id} className={cn(box, "border bg-muted transition duration-350 ease-pop starting:scale-95 motion-reduce:transition-none")}><Missed state={state} run={run} picture={picture} /></div>
}

/** The image sharpens in once loaded. If the file is broken, say so and do not show a broken picture. */
export function Photo({ src, alt, broken: line }: { src?: string; alt: string; broken?: string }) {
  const [got, setGot] = useState<{ src?: string; as?: "ready" | "broken" }>({ src })
  if (got.src !== src) setGot({ src })
  if (!src || got.as === "broken") return <span role="img" aria-label={line} className="grid size-full place-content-center place-items-center gap-2 bg-accent p-4 text-center text-sm text-muted-foreground"><ImageOff aria-hidden className="size-6" />{line && <span aria-hidden>{line}</span>}</span>
  return (
    <img
      key={src} src={src} alt={alt} loading="lazy" draggable={false} onLoad={() => setGot({ src, as: "ready" })} onError={() => setGot({ src, as: "broken" })}
      ref={(el) => { if (el?.complete && el.naturalWidth && got.as !== "ready") setGot({ src, as: "ready" }) }}
      className={cn("size-full object-cover transition duration-700 ease-soft motion-reduce:transition-none", got.as !== "ready" && "scale-110 opacity-0 blur-xl")}
    />
  )
}

export function Waiting({ text, progress }: { text: string; progress?: number }) {
  return <div className="w-2/3 max-w-52"><Progress bare label={text} value={progress} /></div>
}

/** A failure can be retried. A refusal needs a new prompt, so there is no retry button. */
export function Missed({ state, run, picture }: { state: ImageState; run: Run; picture: Picture }) {
  const words = useWords()
  const failed = picture.state === "failed"
  return (
    <div className="grid size-full place-content-center place-items-center gap-2 p-4 text-center text-sm text-muted-foreground">
      {failed ? <CloudOff aria-hidden className="size-6" /> : <Ban aria-hidden className="size-6" />}
      <p className="max-w-52 text-pretty">{failed ? state.text.failed : state.text.blocked}</p>
      {failed && !state.locked && <Button onClick={() => state.onAgain(run.id, picture.id)}><RotateCcw aria-hidden className="size-4" />{words.retry}</Button>}
    </div>
  )
}
