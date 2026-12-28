import { ArrowUp, CircleAlert, Plus, Square } from "lucide-react"
import { useRef } from "react"
import { FileChip } from "@/components/file-chip/file-chip"
import { IconButton } from "@/components/icon-button/icon-button"
import { Select } from "@/components/select/select"
import { Tooltip, TooltipGroup } from "@/components/tooltip/tooltip"
import { Reveal, useAfterMotion } from "@/lib/reveal"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { usePromptInput, type PromptFile, type PromptInputProps } from "./use-prompt-input"

export type { PromptFile, PromptInputProps, PromptModel, PromptStatus } from "./use-prompt-input"

export function PromptInput(props: PromptInputProps) {
  const words = useWords()
  const prompt = usePromptInput(props)
  const footer = !!props.models?.length || !!props.tools || props.quotaLeft !== undefined
  const locked = prompt.running || prompt.disabled
  return (
    <form {...prompt.formProps} className={cn("flex w-full flex-col", props.className)}>
      <div className={cn("border transition-colors duration-150 motion-reduce:transition-none", footer ? "rounded-tray bg-muted p-1" : "rounded-field", prompt.dragging && "border-signal bg-accent")}>
        <div className={cn("flex flex-col gap-2 rounded-field bg-card p-2 text-card-foreground shadow-2 transition duration-300 ease-pop motion-reduce:transition-none has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring", prompt.dragging && "scale-97")}>
          <Reveal open={prompt.files.length > 0} className="-mb-2">
            <Files files={prompt.files} onRemove={locked ? undefined : props.onFileRemove} />
          </Reveal>
          <textarea
            {...prompt.textareaProps}
            className="min-h-16 w-full resize-none bg-transparent px-3 pt-2 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-muted-foreground"
          />
          {/* Opens downwards so it doesn't cover the text being typed. */}
          <TooltipGroup side="bottom">
            <div className="flex items-center gap-2">
              {props.onFilesAdd && (
                <Tooltip>
                  <IconButton aria-label={words.attach} onClick={prompt.openFiles} disabled={locked}>
                    <Plus aria-hidden />
                  </IconButton>
                </Tooltip>
              )}
              <span className={cn("text-sm font-medium text-signal-ink", swap, !prompt.dragging && "invisible -translate-x-3 opacity-0")}>{words.dropHere}</span>
              {/* Two buttons share one spot. One shrinks as the other grows. */}
              <span className="ml-auto grid *:[grid-area:1/1]">
                <span className={cn(swap, prompt.running && "invisible scale-50 rotate-90 opacity-0")}>
                  {/* The button pops in with the first character. */}
                  <Tooltip shortcut="Enter">
                    <IconButton tone="solid" type="submit" aria-label={words.send} disabled={!prompt.canSend} className="disabled:scale-90">
                      <ArrowUp aria-hidden />
                    </IconButton>
                  </Tooltip>
                </span>
                <span className={cn(swap, !prompt.running && "invisible scale-50 -rotate-90 opacity-0")}>
                  <Tooltip>
                    <IconButton tone="solid" aria-label={words.stop} onClick={props.onStop}>
                      <Square aria-hidden className="fill-current p-1" />
                    </IconButton>
                  </Tooltip>
                </span>
              </span>
            </div>
          </TooltipGroup>
        </div>
        {footer && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex min-w-0 flex-wrap items-center">
              {!!props.models?.length && <Select label="Model" options={props.models} value={props.modelId} defaultValue={props.models[0].id} onValueChange={props.onModelChange} disabled={locked} />}
              {props.tools}
            </div>
            {props.quotaLeft !== undefined && <Quota left={props.quotaLeft} />}
          </div>
        )}
      </div>
      <Reveal open={props.status === "error"}>
        <p id={prompt.errorId} role="alert" className="flex items-center gap-2 px-3 pt-2 text-sm text-destructive">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          <span>{props.errorMessage ?? words.sendFailed}</span>
          {props.onRetry && (
            <button
              type="button"
              onClick={props.onRetry}
              className="ml-auto shrink-0 rounded-lg px-2 py-1 font-medium text-foreground underline underline-offset-4 outline-none transition duration-300 ease-spring active:scale-92 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {words.retry}
            </button>
          )}
        </p>
      </Reveal>
      <input {...prompt.fileInputProps} />
    </form>
  )
}

const swap = "transition-[opacity,scale,rotate,translate,visibility] duration-350 ease-pop motion-reduce:transition-none"

function Files({ files, onRemove }: { files: PromptFile[]; onRemove?: (id: string) => void }) {
  const { list, drop } = usePresence(files)
  return (
    <ul className="flex flex-wrap gap-y-2 px-1 pt-1 pb-2">
      {list.map(({ item, entering, leaving }) => (
        <FileItem key={item.id} file={item} entering={entering} leaving={leaving} onRemove={onRemove && (() => onRemove(item.id))} onGone={() => drop(item.id)} />
      ))}
    </ul>
  )
}

/** Chips open up when added and fold away when removed. The ones after them slide into the gap. */
function FileItem({ file, entering, leaving, onRemove, onGone }: { file: PromptFile; entering: boolean; leaving: boolean; onRemove?: () => void; onGone: () => void }) {
  const ref = useRef<HTMLLIElement>(null)
  useAfterMotion(ref, leaving, onGone)
  return (
    <li
      ref={ref}
      inert={leaving}
      aria-hidden={leaving || undefined}
      className={cn(
        "grid min-w-0 grid-cols-[1fr] transition-[grid-template-columns,opacity,scale] duration-320 ease-pop motion-reduce:transition-none",
        entering && "starting:scale-60 starting:grid-cols-[0fr] starting:opacity-0",
        leaving && "scale-60 grid-cols-[0fr] opacity-0",
      )}
    >
      <div className="flex min-w-0 overflow-clip pr-2">
        <FileChip name={file.name} onRemove={onRemove} />
      </div>
    </li>
  )
}

function Quota({ left }: { left: number }) {
  const words = useWords()
  const percent = Math.round(Math.min(1, Math.max(0, left)) * 100)
  return (
    <span className="flex shrink-0 items-center gap-2 pr-3 text-sm text-muted-foreground tabular-nums">
      <svg aria-hidden viewBox="0 0 16 16" className="size-4 -rotate-90 fill-none stroke-3">
        <circle cx="8" cy="8" r="6" className="stroke-border" />
        <circle cx="8" cy="8" r="6" pathLength="100" strokeDasharray={`${percent} 100`} className="stroke-signal transition-[stroke-dasharray] duration-400 ease-soft motion-reduce:transition-none" />
      </svg>
      {words.quotaLeft(percent)}
    </span>
  )
}
