import { useRef, useState } from "react"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { useWords } from "@/lib/words"
import type { Done, Held, ImageScreenProps, Look, Picture, Run } from "./image"
import { en } from "./text"

type Note = { line: string; picture?: string; again?: () => void }
export type Spot = { run: string; picture?: string }

export function useImageScreen(props: ImageScreenProps) {
  const { runs, text = en, prompt } = props
  const toast = useToast()
  const words = useWords()
  const root = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState("")
  const [look, setLook] = useState<Look>(props.startLook ?? { ratio: "1:1", count: 4, closeness: 60 })
  const [files, setFiles] = useState<Held[]>([])
  const [sending, setSending] = useState<"busy" | "failed">()
  const [spot, setSpot] = useState<Spot | null>(null)
  const busy = useRef(false)

  const run = runs.find((r) => r.id === spot?.run)
  const picture = run?.pictures.find((p) => p.id === spot?.picture)

  /** The message for the action just done. With `again` it failed and can be retried. */
  const [note, setNote] = useState<Note>()
  const attempt = async (job: () => Done, done: string, missed: string): Promise<ToastMessage | void> => {
    try {
      await job()
      setNote({ line: done })
    } catch {
      return { tone: "error", title: missed, detail: text.checkConnection, action: { label: words.retry, onClick: () => attempt(job, done, missed) } }
    }
  }
  /** Actions on one image report inside the image viewer: a toast in the corner would cover the dialog's buttons. */
  const onPicture = async (id: string, job: () => Done, done: string, missed: string) => {
    try {
      await job()
      setNote({ line: done, picture: id })
    } catch {
      setNote({ line: missed, picture: id, again: () => onPicture(id, job, done, missed) })
    }
  }
  const create = async () => {
    // Two quick presses: the second arrives before the screen redraws, so block it with a ref.
    if (busy.current || !value.trim() || props.locked) return
    busy.current = true
    setSending("busy")
    const id = crypto.randomUUID()
    try {
      await props.onCreate(id, { prompt: value.trim(), look, modelId: prompt?.modelId, uploads: files.flatMap((f) => f.file ?? []), from: files.flatMap((f) => f.from ?? []) })
      setSending(undefined)
      setFiles([])
      return id
    } catch {
      setSending("failed")
    } finally {
      busy.current = false
    }
  }
  const findPrompt = () => [...(root.current?.querySelectorAll("textarea") ?? [])].find((el) => el.checkVisibility()) ?? null
  const toPrompt = () => requestAnimationFrame(() => findPrompt()?.focus())
  return {
    ...props, text, root, value, setValue, look, setLook, files, sending, run, picture, note, setSpot, create, findPrompt, toPrompt,
    status: props.status ?? ("ready" as const),
    addFiles: (list: File[]) => setFiles((all) => [...all, ...list.map((file) => ({ id: crypto.randomUUID(), name: file.name, file }))]),
    dropFile: (id: string) => setFiles((all) => all.filter((f) => f.id !== id)),
    /** Brings back the prompt and options of an old run. */
    reuse: (old: Run) => { setValue(old.prompt); setLook(old.look); toPrompt() },
    /** Uses a generated image as the reference for the next run. */
    follow: (from: Run, one: Picture) => {
      setFiles((all) => [...all.filter((f) => !f.from), { id: one.id, name: text.sample, from: one.id }])
      setValue(from.prompt)
      setLook(from.look)
      toPrompt()
    },
    download: (one: Picture, from: Run) => onPicture(one.id, () => props.onDownload(one, from), text.downloaded, text.downloadFailed),
    remove: (from: Run, one: Picture) => onPicture(one.id, async () => {
      const at = from.pictures.indexOf(one)
      const near = from.pictures[at + 1] ?? from.pictures[at - 1]
      const after = runs[runs.indexOf(from) + 1] ?? runs[runs.indexOf(from) - 1]
      await props.onRemove(from.id, one.id)
      // Only move to the neighbouring image if still on the image just deleted.
      setSpot((now) => (now?.picture !== one.id ? now : near ? { run: from.id, picture: near.id } : after ? { run: after.id, picture: after.pictures[0]?.id } : null))
    }, text.removed, text.removeFailed),
    removeRun: async (gone: Run) => { const bad = await attempt(async () => {
      await props.onRemoveRun(gone.id)
      setSpot((now) => (now?.run === gone.id ? null : now))
    }, text.removedRun, text.removeRunFailed); if (bad) toast(bad) },
  }
}
export type ImageState = ReturnType<typeof useImageScreen>
