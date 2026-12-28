import { useRef } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Avatar } from "@/components/avatar/avatar"
import { PromptInput } from "@/components/prompt-input/prompt-input"
import { press } from "@/lib/motion"
import { useWide } from "@/lib/use-wide"
import { cn } from "@/lib/utils"
import type { ImageScreenProps } from "./image"
import { Wall } from "./image-wall"
import { LookButton, LookOptions } from "./options"
import { Viewer } from "./picture-viewer"
import { useImageScreen, type ImageState } from "./use-image-screen"

export type { ImageRequest, ImageScreenProps, Look, Picture, Ratio, Run } from "./image"

/** The left column stays put: options on top, composer at the bottom. Images hang as a wall on the right, one row per run. */
export function ImageScreen(props: ImageScreenProps) {
  const state = useImageScreen(props)
  const { root } = state
  const wide = useWide(root, 860)
  const wall = useRef<HTMLDivElement>(null)
  const top = () => wall.current?.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  return (
    <div ref={root} className={cn("flex h-full min-h-0", wide ? "bg-muted" : "bg-background")}>
      {wide && (
        <aside className="flex w-90 shrink-0 flex-col">
          <TopBar state={state} className="px-4" />
          {/* On short screens only the options scroll, and the composer stays at the bottom. */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4"><LookOptions state={state} /></div>
          <div className="shrink-0 px-2 pb-2"><Composer state={state} options={false} onMade={top} /></div>
        </aside>
      )}
      <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col overflow-clip", wide && "my-1 mr-1 rounded-field border bg-background")}>
        <div ref={wall} className="min-h-0 flex-1 overflow-y-auto">
          {!wide && <TopBar state={state} className="px-3" />}
          <Wall state={state} />
        </div>
        {!wide && <div className="mx-auto w-full max-w-2xl shrink-0 p-2"><Composer state={state} options onMade={top} /></div>}
      </div>
      <span role="status" className="sr-only">{!state.note?.again && state.note?.line}</span>
      <Viewer state={state} />
    </div>
  )
}

function TopBar({ state, className }: { state: ImageState; className?: string }) {
  const { brand, account } = state
  return (
    <header className={cn("flex h-14 shrink-0 items-center gap-2", className)}>
      <span aria-hidden className="grid size-8 place-items-center [&_svg]:size-5">{brand.mark}</span>
      <span className="min-w-0 flex-1 truncate font-medium">{brand.name}</span>
      {account && <ActionMenu label={account.name} actions={account.actions} trigger={<button type="button" aria-label={account.name} className={cn(press, "cursor-pointer rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring")}><Avatar name={account.name} src={account.src} /></button>} />}
    </header>
  )
}

/** The text stays after sending, because people often tweak it a little and generate again. */
function Composer({ state, options, onMade }: { state: ImageState; options: boolean; onMade: () => void }) {
  const create = async () => { if (await state.create()) onMade() }
  return (
    <div className="flex flex-col gap-2">
      {state.banner}
      <PromptInput
        {...state.prompt} value={state.value} onValueChange={state.setValue} files={state.files} onFilesAdd={state.addFiles} onFileRemove={state.dropFile}
        status={state.locked ? "disabled" : state.sending === "failed" ? "error" : "idle"} onSubmit={() => void create()} onRetry={() => void create()}
        tools={options && <LookButton state={state} />}
      />
    </div>
  )
}
