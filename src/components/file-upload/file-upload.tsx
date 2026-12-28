import { ArrowUp, Check, CircleAlert, RotateCcw, X } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { IconButton } from "@/components/icon-button/icon-button"
import { Reveal, useAfterMotion } from "@/lib/reveal"
import { usePresence } from "@/lib/use-presence"
import { cn } from "@/lib/utils"
import { useWords, type Words } from "@/lib/words"
import { useFileUpload, type FileUploadProps, type Upload, type UploadFile } from "./use-file-upload"

export type { FileUploadProps, UploadFile } from "./use-file-upload"

/** The drop area and the list on one sheet. Each row's background fills with the progress. */
export function FileUpload(props: FileUploadProps) {
  const words = useWords()
  const up = useFileUpload(props)
  const { choose } = up
  const { list, drop } = usePresence(props.files)
  const { files, disabled, onRetry, maxSize } = props
  const hint = [props.hint, maxSize && words.upTo(words.fileSize(maxSize))].filter(Boolean).join(". ")
  const count = files.length > 0 && words.uploaded(up.done, files.length)
  const broken = up.failed > 0 && words.failedFiles(up.failed)

  // A long list scrolls to the file just added, after it has opened to full height.
  const box = useRef<HTMLUListElement>(null)
  const before = useRef(files.length)
  useEffect(() => {
    const more = files.length > before.current
    before.current = files.length
    if (!more) return
    const timer = setTimeout(() => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 360)
    return () => clearTimeout(timer)
  }, [files.length])

  return (
    <div>
      <div {...up.zone} className={cn("rounded-tray border bg-muted p-1 transition-colors duration-150 motion-reduce:transition-none", up.dragging && "border-signal bg-accent")}>
        <div className={cn("rounded-field bg-card p-1 text-card-foreground shadow-1 transition duration-300 ease-pop motion-reduce:transition-none", up.dragging && "scale-98")}>
          {/* Pressing anywhere in the area also opens it. With the keyboard, use the button on the tray. */}
          <div onClick={disabled ? undefined : up.open} className={cn("flex h-24 items-center justify-center gap-4 rounded-2xl px-4", disabled ? "text-muted-foreground" : "cursor-pointer")}>
            <span aria-hidden className={cn("grid size-12 shrink-0 place-items-center rounded-control border bg-card shadow-1 transition duration-420 ease-spring motion-reduce:transition-none", up.dragging && "-translate-y-1 scale-115 border-signal bg-signal text-signal-foreground")}><ArrowUp className="size-5.5" /></span>
            <span className="min-w-0">
              <span key={String(up.dragging)} className="block font-medium transition duration-300 ease-pop starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">{up.dragging ? words.letGo : words.dropFiles}</span>
              {hint && <span className="block text-sm text-pretty text-muted-foreground">{hint}</span>}
            </span>
          </div>
          <Reveal open={files.length > 0}>
            <ul ref={box} className="flex max-h-80 flex-col gap-1 overflow-y-auto overscroll-contain">
              {list.map(({ item, entering, leaving }) => (
                <Item key={item.id} entering={entering} leaving={leaving} onGone={() => drop(item.id)}><Row file={item} up={up} onRetry={onRetry} /></Item>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="flex min-h-12 items-center justify-between gap-3 p-1 pt-2 pl-3">
          <span aria-hidden className="flex min-w-0 flex-wrap gap-x-3 text-sm text-muted-foreground tabular-nums">{count && <span>{count}</span>}{broken && <span className="text-destructive">{broken}</span>}</span>
          <Button ref={choose} onClick={up.open} disabled={disabled}>{words.chooseFiles}</Button>
        </div>
      </div>
      <Refused up={up} />
      <span role="status" className="sr-only">{[count, broken].filter(Boolean).join(", ")}</span>
      <input {...up.inputProps} />
    </div>
  )
}

function Item({ entering, leaving, onGone, children }: { entering: boolean; leaving: boolean; onGone: () => void; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null)
  useAfterMotion(ref, leaving, onGone)
  return (
    <li ref={ref} inert={leaving} className={cn("grid min-w-0 shrink-0 grid-rows-[1fr] transition-[grid-template-rows,opacity,scale] duration-350 ease-pop motion-reduce:transition-none", entering && "starting:scale-90 starting:grid-rows-[0fr] starting:opacity-0", leaving && "scale-90 grid-rows-[0fr] opacity-0 duration-220")}>
      <div className="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:4px]">{children}</div>
    </li>
  )
}

/** One file row. The row background is the progress. */
function Row({ file, up, onRetry }: { file: UploadFile; up: Upload; onRetry?: FileUploadProps["onRetry"] }) {
  const words = useWords()
  const failed = file.status === "failed"
  return (
    <div className="relative isolate flex h-15 items-center gap-3 overflow-clip rounded-control pr-1 pl-2.5">
      <span aria-hidden style={{ width: `${file.status === "waiting" ? 0 : file.status === "done" ? 100 : (file.progress ?? 0) * 100}%` }} className={cn("absolute inset-y-0 left-0 -z-1 transition-[width,background-color,opacity] duration-420 ease-soft motion-reduce:transition-none", failed ? "bg-destructive-soft" : "bg-signal/15", file.status === "done" && "opacity-0 delay-200")} />
      <Face file={file} />
      <div className="min-w-0 flex-1 text-sm">
        <Name name={file.name} />
        <p className={cn("truncate tabular-nums", failed ? "text-destructive" : "text-muted-foreground")}>{note(file, words)}</p>
      </div>
      <Mark file={file} onRetry={onRetry} />
      <IconButton data-remove aria-label={words.removeFile(file.name)} onClick={up.remove(file.id)} className="group -ml-3 cursor-pointer"><X aria-hidden className="transition-transform duration-300 ease-spring group-hover:rotate-90 motion-reduce:transition-none" /></IconButton>
    </div>
  )
}

function note(file: UploadFile, words: Words) {
  const size = words.fileSize(file.size)
  if (file.status === "failed") return file.error ?? words.uploadFailed
  if (file.status === "waiting") return `${size}, ${words.waiting.toLowerCase()}`
  return file.status === "uploading" ? `${words.fileSize(file.size * (file.progress ?? 0))} / ${size}` : size
}

/** The mark at the end: percentage, tick or retry button, always in the same 40px slot. */
function Mark({ file, onRetry }: { file: UploadFile; onRetry?: FileUploadProps["onRetry"] }) {
  const words = useWords()
  if (file.status === "failed") return onRetry
    ? <IconButton aria-label={`${words.retry}: ${file.name}`} onClick={(e) => {
      // This button is about to go, so move focus to the remove button on the same row.
      e.currentTarget.closest("li")?.querySelector<HTMLElement>("[data-remove]")?.focus()
      onRetry(file.id)
    }} className="group cursor-pointer text-destructive"><RotateCcw aria-hidden className="transition-transform duration-350 ease-spring group-hover:-rotate-45 motion-reduce:transition-none" /></IconButton>
    : <span className="grid size-10 place-items-center text-destructive"><CircleAlert aria-hidden className="size-5" /></span>
  return (
    <span className="grid size-10 shrink-0 place-items-center text-xs font-medium text-muted-foreground tabular-nums *:[grid-area:1/1]">
      <Check aria-hidden strokeWidth={2.6} className={cn("size-5 text-success transition duration-420 ease-spring motion-reduce:transition-none", file.status !== "done" && "scale-0 -rotate-45")} />
      {file.status === "uploading" && <span>{Math.round((file.progress ?? 0) * 100)}%</span>}
    </span>
  )
}

const ending = (name: string) => name.match(/\.([^.]{1,5})$/)?.[1].toUpperCase() ?? ""

/** A preview image, or the file extension on a sheet of paper. If the image cannot be drawn it also falls back to the extension. */
function Face({ file }: { file: UploadFile }) {
  const [broken, setBroken] = useState<string>()
  const show = file.preview && file.preview !== broken
  return (
    <span aria-hidden className="relative grid size-10 shrink-0 place-items-center overflow-clip rounded-lg border bg-card text-xs font-semibold text-muted-foreground">
      {show ? <img src={file.preview} alt="" onError={() => setBroken(file.preview)} className="absolute inset-0 size-full object-cover" /> : ending(file.name)}
    </span>
  )
}

/** Truncated in the middle, but the file extension is always visible. */
function Name({ name }: { name: string }) {
  const at = name.lastIndexOf(".")
  const cut = at > 0 && name.length - at <= 6 ? at : name.length
  return <span title={name} className="flex min-w-0 font-medium"><span className="truncate">{name.slice(0, cut)}</span><span className="shrink-0 whitespace-pre">{name.slice(cut)}</span></span>
}

/** Why a file was not accepted, right under the block. Goes away on the next add or when closed. */
function Refused({ up }: { up: Upload }) {
  const words = useWords()
  const shown = up.refused.slice(0, 4)
  return (
    <div role="alert">
      <Reveal open={up.refused.length > 0}>
        <div className="flex items-start gap-2 pt-2 pl-3 text-sm text-destructive">
          <CircleAlert aria-hidden className="mt-2.5 size-4.5 shrink-0" />
          <ul className="min-w-0 flex-1 py-2 wrap-break-word">{shown.map((r, i) => <li key={i}>{r}</li>)}{up.refused.length > shown.length && <li>{words.andMore(up.refused.length - shown.length)}</li>}</ul>
          <IconButton aria-label={words.close} onClick={up.clearRefused} className="cursor-pointer"><X aria-hidden /></IconButton>
        </div>
      </Reveal>
    </div>
  )
}
