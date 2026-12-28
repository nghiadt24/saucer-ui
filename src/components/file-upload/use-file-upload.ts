import { useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type MouseEvent } from "react"
import { useWords, type Words } from "@/lib/words"

export type UploadFile = {
  id: string
  name: string
  /** In bytes. */
  size: number
  status: "waiting" | "uploading" | "done" | "failed"
  /** From 0 to 1, while uploading. */
  progress?: number
  /** Preview image address. Without it the file extension is shown. */
  preview?: string
  /** Why it failed. Leave it out for a general message. */
  error?: string
}

export type FileUploadProps = {
  files: UploadFile[]
  /** Only receives files that passed the type, size and count checks. */
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  onRetry?: (id: string) => void
  /** Like the `accept` attribute of a file input, such as "image/*,.pdf". */
  accept?: string
  /** Maximum size of one file, in bytes. */
  maxSize?: number
  maxFiles?: number
  /** Says which files are accepted, such as "JPG or PNG images". The maximum size is added automatically. */
  hint?: string
  disabled?: boolean
}

function fits(file: File, accept?: string) {
  if (!accept?.trim()) return true
  return accept.split(",").map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith(".") ? file.name.toLowerCase().endsWith(a)
      : /\/\*$/.test(a) ? file.type.startsWith(a.slice(0, -1))
        : file.type === a)
}

/** Splits the accepted files from the reason for each rejected one. */
function sort(list: File[], folders: string[], { accept, maxSize, maxFiles, files }: FileUploadProps, words: Words) {
  const refused = folders.map(words.noFolders)
  let good = list.filter((f) => {
    if (!fits(f, accept)) { refused.push(words.wrongType(f.name)); return false }
    if (maxSize && f.size > maxSize) { refused.push(words.tooBig(f.name, words.fileSize(maxSize))); return false }
    return true
  })
  const room = maxFiles === undefined ? Infinity : Math.max(0, maxFiles - files.length)
  if (good.length > room) { good = good.slice(0, room); refused.push(words.tooMany(maxFiles!)) }
  return { good, refused }
}

const hasFiles = (e: { dataTransfer: DataTransfer | null }) => !!e.dataTransfer?.types.includes("Files")

export function useFileUpload(props: FileUploadProps) {
  const { files, disabled, onAdd, onRemove } = props
  const words = useWords()
  const input = useRef<HTMLInputElement>(null)
  const choose = useRef<HTMLButtonElement>(null)
  const [dragging, setDragging] = useState(false)
  const [refused, setRefused] = useState<string[]>([])

  // A drop that misses makes the browser open the file over the page. Block that, unless another part of the page takes files itself.
  useEffect(() => {
    const stop = (e: globalThis.DragEvent) => {
      if (!hasFiles(e) || e.defaultPrevented) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = "none"
    }
    addEventListener("dragover", stop)
    addEventListener("drop", stop)
    return () => { removeEventListener("dragover", stop); removeEventListener("drop", stop) }
  }, [])

  const add = (list: File[], folders: string[] = []) => {
    if (disabled || !(list.length + folders.length)) return
    const { good, refused } = sort(list, folders, props, words)
    setRefused(refused)
    if (good.length) onAdd(good)
  }
  const open = () => input.current?.click()

  return {
    dragging, refused, open, choose,
    clearRefused: () => setRefused([]),
    done: files.filter((f) => f.status === "done").length,
    failed: files.filter((f) => f.status === "failed").length,
    /** Removes a file and moves focus to the next one, or to the choose button when none are left. */
    remove: (id: string) => (e: MouseEvent<HTMLElement>) => {
      // Skip the files that are on their way out.
      const all = [...(e.currentTarget.closest("ul")?.querySelectorAll<HTMLElement>("li:not([inert]) [data-remove]") ?? [])]
      const at = all.indexOf(e.currentTarget)
      const near = all[at + 1] ?? all[at - 1]
      ;(near ?? choose.current)?.focus()
      onRemove(id)
    },
    zone: {
      "data-zone": "",
      onDragOver: (e: DragEvent) => {
        if (disabled || !hasFiles(e)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = "copy"
        setDragging(true)
      },
      onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false) },
      onDrop: (e: DragEvent) => {
        if (disabled || !hasFiles(e)) return
        e.preventDefault()
        setDragging(false)
        // Folders also appear in the file list and can only be told apart by their entry.
        const items = [...e.dataTransfer.items].filter((i) => i.kind === "file").map((i) => ({ file: i.getAsFile(), folder: i.webkitGetAsEntry?.()?.isDirectory }))
        add(items.flatMap((i) => (i.file && !i.folder ? [i.file] : [])), items.flatMap((i) => (i.folder && i.file ? [i.file.name] : [])))
      },
      onPaste: (e: ClipboardEvent) => {
        if (disabled || !e.clipboardData.files.length) return
        e.preventDefault()
        add([...e.clipboardData.files])
      },
    },
    inputProps: {
      ref: input, type: "file" as const, hidden: true, disabled, accept: props.accept, multiple: props.maxFiles !== 1,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        add([...(e.target.files ?? [])])
        // Clear it so that picking the file just removed still registers.
        e.target.value = ""
      },
    },
  }
}

export type Upload = ReturnType<typeof useFileUpload>
