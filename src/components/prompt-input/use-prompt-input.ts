import type { SelectOption } from "@/components/select/select"
import { useWords } from "@/lib/words"
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react"

export type PromptFile = { id: string; name: string }
export type PromptModel = SelectOption
export type PromptStatus = "idle" | "running" | "error" | "disabled"

export type PromptInputProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (prompt: { text: string; files: PromptFile[]; modelId?: string }) => void
  onStop?: () => void
  onRetry?: () => void
  status?: PromptStatus
  errorMessage?: string
  files?: PromptFile[]
  onFilesAdd?: (files: File[]) => void
  onFileRemove?: (id: string) => void
  models?: PromptModel[]
  modelId?: string
  onModelChange?: (id: string) => void
  /** Share of the quota that is left, from 0 to 1. Leave it out to hide the ring. */
  quotaLeft?: number
  /** Another option button, on the tray next to the model. */
  tools?: ReactNode
  placeholder?: string
  label?: string
  className?: string
}

export function usePromptInput(props: PromptInputProps, { maxHeight = 240 } = {}) {
  const { status = "idle", files = [], onFilesAdd, onSubmit, onValueChange, modelId } = props
  const words = useWords()
  const [inner, setInner] = useState(props.defaultValue ?? "")
  const [dragging, setDragging] = useState(false)
  const text = props.value ?? inner
  const id = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const running = status === "running"
  const disabled = status === "disabled"
  const canSend = !running && !disabled && text.trim().length > 0

  const setText = useCallback(
    (next: string) => {
      setInner(next)
      onValueChange?.(next)
    },
    [onValueChange],
  )

  const fit = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    const from = el.offsetHeight
    el.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel())
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden"
    // After sending, the box shrinks smoothly. It grows at once, so the line being typed is never hidden.
    const to = el.offsetHeight
    if (to < from && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate({ height: [`${from}px`, `${to}px`] }, { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
  }, [maxHeight])

  // A new width wraps the text differently, so measure again.
  useLayoutEffect(() => {
    fit()
    const el = textareaRef.current
    if (!el) return
    let width = el.clientWidth
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return
      width = el.clientWidth
      fit()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [fit, text])

  const submit = () => {
    if (!canSend) return
    onSubmit?.({ text: text.trim(), files, modelId })
    if (props.value === undefined) setInner("")
  }

  const add = (list: FileList | null) => {
    if (list?.length && !disabled && !running) onFilesAdd?.([...list])
  }

  return {
    text,
    setText,
    files,
    running,
    disabled,
    canSend,
    dragging,
    openFiles: () => fileRef.current?.click(),
    errorId: `${id}-error`,
    formProps: {
      onSubmit: (event: FormEvent) => {
        event.preventDefault()
        submit()
      },
      onDragOver: (event: DragEvent) => {
        if (!onFilesAdd || disabled || running) return
        event.preventDefault()
        setDragging(true)
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
      },
      onDrop: (event: DragEvent) => {
        if (!onFilesAdd) return
        event.preventDefault()
        setDragging(false)
        add(event.dataTransfer.files)
      },
    },
    textareaProps: {
      ref: textareaRef,
      rows: 1,
      value: text,
      disabled,
      "aria-label": props.label ?? words.promptLabel,
      "aria-invalid": status === "error" || undefined,
      "aria-describedby": status === "error" ? `${id}-error` : undefined,
      placeholder: props.placeholder ?? words.promptPlaceholder,
      onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value),
      onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
        // While an input method is composing, Enter belongs to it. Safari reports this as keyCode 229.
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        if (event.key !== "Enter" || event.shiftKey) return
        event.preventDefault()
        submit()
      },
      onPaste: (event: ClipboardEvent) => {
        if (!onFilesAdd || !event.clipboardData.files.length) return
        event.preventDefault()
        add(event.clipboardData.files)
      },
    },
    fileInputProps: {
      ref: fileRef,
      type: "file" as const,
      multiple: true,
      hidden: true,
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        add(event.target.files)
        event.target.value = ""
      },
    },
  }
}
