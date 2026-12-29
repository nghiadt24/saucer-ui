import { CloudOff, Copy, FolderPlus, LogOut, Pencil, RotateCcw, SearchX, Trash2, Upload, Users, X } from "lucide-react"
import { useRef, useState } from "react"
import type { MenuAction } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { CardGrid } from "@/components/card-grid/card-grid"
import { Dialog } from "@/components/dialog/dialog"
import { EmptyState, type EmptyStateProps } from "@/components/empty-state/empty-state"
import { Loading } from "@/components/loading/loading"
import { ProjectCard } from "@/components/project-card/project-card"
import { matches } from "@/components/search-filter/match"
import { SearchFilter } from "@/components/search-filter/search-filter"
import { Select } from "@/components/select/select"
import { Tabs } from "@/components/tabs/tabs"
import { TextField } from "@/components/text-field/text-field"
import { useToast, type ToastMessage } from "@/components/toast/toast"
import { Reveal } from "@/lib/reveal"
import { useInBrowser } from "@/lib/use-in-browser"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import type { Place, Project } from "./project"
import { en, type ProjectsText } from "./text"

type Done = void | Promise<unknown>

/** The screen shows `projects` and calls the functions below. It holds no data itself. If a function returns a Promise, the screen waits before saying it is done, and a rejected one shows an error with a retry button. */
export type ProjectsScreenProps = {
  projects: Project[]
  status?: "ready" | "loading" | "failed"
  /** Loads the list again after a failure. */
  onRetry?: () => void
  onOpen?: (project: Project) => void
  onCreate: (name: string) => Done
  /** Leave it out to hide the upload button. */
  onUpload?: (files: File[]) => Done
  onRename: (project: Project, name: string) => Done
  onDuplicate: (project: Project, name: string) => Done
  onTrash: (project: Project) => Done
  onRestore: (project: Project) => Done
  onDelete: (project: Project) => Done
  onLeave: (project: Project) => Done
  text?: ProjectsText
}

const DAY = 864e5
const time = (p: Project) => new Date(p.editedAt).getTime()
const age = (p: Project) => Date.now() - time(p)
const has = (p: Project) => [p.kind ?? "", age(p) < 7 * DAY ? "week" : "", age(p) < 30 * DAY ? "month" : ""]

/** Place it inside `Toaster`. */
export function ProjectsScreen({ projects, status = "ready", text = en, ...on }: ProjectsScreenProps) {
  const toast = useToast()
  const words = useWords()
  const live = useInBrowser()
  const [tab, setTab] = useState<string>("mine")
  const [sort, setSort] = useState("edited")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState<Project | null>(null)
  const [name, setName] = useState("")
  const createButton = useRef<HTMLButtonElement>(null)
  const picker = useRef<HTMLInputElement>(null)

  const filters = [
    { id: "kind", name: text.kind, options: [{ id: "image", name: text.image }, { id: "video", name: text.video }, { id: "page", name: text.page }] },
    { id: "edited", name: text.edited, options: [{ id: "week", name: text.week }, { id: "month", name: text.month }] },
  ]
  const of = (place: Place) => projects.filter((p) => p.place === place).sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : time(b) - time(a)))
  const found = (place: Place) => of(place).filter((p) => matches(p.name, selected.length ? has(p) : [], query, selected, filters))
  const here = of(tab as Place).length
  const searching = !!query.trim() || selected.length > 0
  const loading = status === "loading"
  // If projects are already on screen, keep them instead of showing the error state.
  const failed = status === "failed" && !projects.length
  const firstTime = !loading && tab === "mine" && !here

  const clearSearch = () => {
    setQuery("")
    setSelected([])
  }
  /** If a filter hides the new card, people think it wasn't created. */
  const showNew = () => {
    setTab("mine")
    clearSearch()
  }

  const attempt = async (job: () => Done, done: ToastMessage, missed: string): Promise<ToastMessage> => {
    try {
      await job()
      return done
    } catch {
      return { tone: "error", title: missed, detail: text.checkConnection, action: { label: words.retry, onClick: () => attempt(job, done, missed) } }
    }
  }
  const run = async (...step: Parameters<typeof attempt>) => { toast(await attempt(...step)) }

  const startCreate = () => {
    setName("")
    setCreating(true)
  }
  const upload = async (files: File[]) => {
    if (!files.length || !on.onUpload) return
    setUploading(true)
    await run(async () => {
      await on.onUpload?.(files)
      showNew()
    }, { title: text.uploaded(files.length) }, text.uploadFailed)
    setUploading(false)
  }

  const duplicate = (p: Project): MenuAction => ({ id: "duplicate", name: text.duplicate, icon: <Copy />, onSelect: () => run(async () => {
    await on.onDuplicate(p, text.copyOf(p.name))
    showNew()
  }, { title: text.duplicated(p.name) }, text.unchanged(p.name)) })
  const actions: Record<Place, (p: Project) => MenuAction[]> = {
    mine: (p) => [
      { id: "rename", name: text.rename, icon: <Pencil />, onSelect: () => { setName(p.name); setRenaming(p) } },
      duplicate(p),
      { id: "trash", name: text.moveToTrash, icon: <Trash2 />, onSelect: () => run(() => on.onTrash(p), {
        title: text.movedToTrash(p.name),
        action: { label: text.undo, onClick: () => attempt(() => on.onRestore(p), { title: text.restored(p.name) }, text.unchanged(p.name)) },
      }, text.unchanged(p.name)) },
    ],
    shared: (p) => [
      duplicate(p),
      { id: "leave", name: text.leave, icon: <LogOut />, danger: true, warning: text.leaveWarning, onSelect: () => run(() => on.onLeave(p), { title: text.left(p.name) }, text.unchanged(p.name)) },
    ],
    trash: (p) => [
      { id: "restore", name: text.restore, icon: <RotateCcw />, onSelect: () => run(() => on.onRestore(p), { title: text.restored(p.name) }, text.unchanged(p.name)) },
      { id: "delete", name: text.remove, icon: <Trash2 />, danger: true, warning: text.removeWarning, onSelect: () => run(() => on.onDelete(p), { title: text.removed(p.name) }, text.unchanged(p.name)) },
    ],
  }

  // "Edited yesterday" depends on the day it is read, so a page made earlier leaves that line empty.
  const list = (place: Place, label: string, empty: EmptyStateProps) => {
    const blank = failed
      ? <EmptyState key="failed" title={text.loadFailed} note={text.loadFailedNote} icon={<CloudOff />} actions={on.onRetry && [{ id: "retry", name: words.retry, icon: <RotateCcw />, onSelect: on.onRetry }]} />
      : searching && of(place).length > 0
        ? <EmptyState key="no-match" title={text.noMatch} note={text.noMatchNote} icon={<SearchX />} actions={[{ id: "clear", name: text.clear, icon: <X />, onSelect: clearSearch }]} />
        : <EmptyState key="empty" {...empty} />
    return (
      <Loading loading={loading} label={text.loading} count={6}>
        <CardGrid items={found(place)} label={label} empty={blank}>
          {(p) => (
            <ProjectCard
              name={p.name}
              note={p.place === "shared" && p.sharedBy ? text.sharedBy(p.sharedBy) : live ? text.editedAt(new Date(p.editedAt)) : "\u00a0"}
              covers={p.covers}
              href={p.href}
              onOpen={() => on.onOpen?.(p)}
              actions={actions[p.place](p)}
            />
          )}
        </CardGrid>
      </Loading>
    )
  }

  const sortable = loading || here > 1
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-4">
        <h1 className="mr-auto text-2xl font-semibold">{text.title}</h1>
        <div inert={!sortable} className={cn("transition duration-300 ease-pop motion-reduce:transition-none", !sortable && "scale-90 opacity-0")}>
          <Select label={text.sort} value={sort} onValueChange={setSort} options={[{ id: "edited", name: text.byEdited }, { id: "name", name: text.byName }]} />
        </div>
        {/* The empty state already has this button, so don't repeat it. */}
        {!firstTime && !failed && <Button ref={createButton} tone="solid" onClick={startCreate} className="[&_svg]:size-4.5"><FolderPlus />{text.create}</Button>}
      </header>

      {/* Nothing to search in an empty tab. While loading it stays, so nothing shifts and people can type ahead. */}
      <Reveal open={loading || here > 0} className="-mb-6">
        <div className="pb-6"><SearchFilter label={text.search} query={query} onQueryChange={setQuery} filters={filters} selected={selected} onSelectedChange={setSelected} count={loading ? undefined : found(tab as Place).length} /></div>
      </Reveal>

      <Tabs
        variant="line"
        label={text.groups}
        value={tab}
        onValueChange={setTab}
        items={[
          { id: "mine", name: text.mine, content: list("mine", text.mineList, {
            title: text.mineEmpty,
            note: text.mineEmptyNote,
            actions: [
              { id: "create", name: text.create, icon: <FolderPlus />, onSelect: startCreate },
              ...(on.onUpload ? [{ id: "upload", name: text.upload, icon: <Upload />, onSelect: () => picker.current?.click(), busy: uploading }] : []),
            ],
          }) },
          { id: "shared", name: text.shared, content: list("shared", text.sharedList, { title: text.sharedEmpty, note: text.sharedEmptyNote, icon: <Users /> }) },
          { id: "trash", name: text.trash, count: of("trash").length || undefined, content: list("trash", text.trashList, { title: text.trashEmpty, note: text.trashEmptyNote, icon: <Trash2 /> }) },
        ]}
      />
      <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => {
        void upload([...(e.target.files ?? [])])
        // Picking the same file again must still fire a change event.
        e.target.value = ""
      }} />

      <Dialog returnFocus={createButton} open={creating} onOpenChange={setCreating} title={text.create} confirmLabel={text.createConfirm} confirmDisabled={!name.trim()} onConfirm={async () => {
        await on.onCreate(name.trim())
        showNew()
        toast({ title: text.created(name.trim()) })
      }}>
        <TextField label={text.createName} value={name} onValueChange={setName} hint={text.createHint} />
      </Dialog>
      <Dialog open={!!renaming} onOpenChange={(open) => !open && setRenaming(null)} title={text.renameTitle} confirmLabel={text.renameConfirm} confirmDisabled={!name.trim()} onConfirm={async () => {
        if (!renaming) return
        await on.onRename(renaming, name.trim())
        toast({ title: text.renamed(name.trim()) })
      }}>
        <TextField label={text.renameName} value={name} onValueChange={setName} />
      </Dialog>
    </div>
  )
}
