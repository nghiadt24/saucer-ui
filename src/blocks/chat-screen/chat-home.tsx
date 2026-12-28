import { CloudOff, RotateCcw, Search } from "lucide-react"
import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Avatar } from "@/components/avatar/avatar"
import { Button } from "@/components/button/button"
import { EmptyState } from "@/components/empty-state/empty-state"
import { Loading } from "@/components/loading/loading"
import { PromptInput } from "@/components/prompt-input/prompt-input"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { promptOf, threadActions } from "./thread-actions"
import type { Thread } from "./thread"
import type { ChatState } from "./use-chat-screen"

const PAGE = 12

export function ChatHome({ state, onFind }: { state: ChatState; onFind: () => void }) {
  const { text, brand, account, welcome, threads, status = "ready", blank } = state
  const words = useWords()
  const [ask, setAsk] = useState("")
  const [limit, setLimit] = useState(PAGE)
  const list = useRef<HTMLUListElement>(null)
  // The "Show more" button disappears or moves down, so move focus to the first card just shown.
  const more = () => { flushSync(() => setLimit(limit + PAGE)); list.current?.children[limit]?.querySelector<HTMLElement>("[data-card]")?.focus({ preventScroll: true }) }
  const posting = state.sending[blank]
  const send = async (prompt: Parameters<ChatState["send"]>[1]) => { if (await state.send(blank, prompt)) setAsk("") }
  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 pb-10 sm:px-8">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <span aria-hidden className="grid size-8 place-items-center [&_svg]:size-5">{brand.mark}</span>
        <span className="min-w-0 flex-1 truncate font-medium">{brand.name}</span>
        {account && <ActionMenu label={account.name} actions={account.actions} trigger={<button type="button" aria-label={account.name} className={cn(press, "cursor-pointer rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring")}><Avatar name={account.name} src={account.src} /></button>} />}
      </header>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pt-[8vh] pb-14">
        <h1 className="text-center text-2xl font-semibold text-balance">{welcome.title}</h1>
        {state.banner}
        <PromptInput
          {...promptOf(state, blank)} value={ask} onValueChange={setAsk} status={state.locked ? "disabled" : posting === "failed" ? "error" : posting === "busy" ? "running" : "idle"}
          onSubmit={send} onStop={() => state.stop(blank)} onRetry={() => void send({ text: ask, files: state.files[blank] ?? [], modelId: state.prompt?.modelId })}
        />
        {!!welcome.ideas?.length && !threads.length && status === "ready" && (
          <ul className="flex flex-wrap justify-center gap-2">{welcome.ideas.map((idea, i) => <li key={idea} style={{ transitionDelay: `${i * 60}ms` }} className="transition duration-420 ease-pop starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none"><Button onClick={() => setAsk(idea)}>{idea}</Button></li>)}</ul>
        )}
      </div>
      {status === "failed" ? <EmptyState icon={<CloudOff />} title={text.loadFailed} note={text.checkConnection} actions={[{ id: "again", name: words.retry, icon: <RotateCcw />, onSelect: () => state.onRetry?.() }]} /> : (threads.length > 0 || status === "loading") && (
        <section>
          <div className="flex items-center justify-between pb-3"><h2 className="text-lg font-semibold">{text.recent}</h2><Button onClick={onFind}><Search aria-hidden className="size-4.5" />{text.find}</Button></div>
          <Loading loading={status === "loading"} label={text.loading} shape="photo" count={6}>
            <ul ref={list} className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{threads.slice(0, limit).map((t, i) => <Card key={t.id} state={state} thread={t} at={i % PAGE} />)}</ul>
            {threads.length > limit && <div className="flex justify-center pt-8"><Button onClick={more}>{text.more}</Button></div>}
          </Loading>
        </section>
      )}
    </div>
  )
}

/** The start of an answer without its Markdown marks. */
const plain = (text: string) => text.slice(0, 400).replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^\s*(#{1,6}|[-*>]|\d+\.)\s+/gm, "").replace(/\*\*|__|`+/g, "")

/** A sheet peeks out of the tray: what the AI just made, or a few lines of the last answer. It rises on hover. */
function Card({ state, thread, at }: { state: ChatState; thread: Thread; at: number }) {
  const { text } = state
  return (
    <li style={{ transitionDelay: `${Math.min(at, 8) * 35}ms` }} className="group/card relative transition duration-420 ease-pop starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none">
      <div aria-hidden className="h-36 overflow-clip rounded-field border bg-muted px-6 pt-5">
        <div inert className="h-full overflow-clip rounded-t-control border border-b-0 bg-card shadow-1 transition-transform duration-380 ease-pop group-hover/card:-translate-y-2 group-has-focus-visible/card:-translate-y-2 motion-reduce:transition-none">
          {thread.cover ? <div className="w-[200%] origin-top-left scale-50 pt-4">{thread.cover}</div> : <p className="line-clamp-4 px-4 pt-3 text-sm text-muted-foreground">{thread.snippet && plain(thread.snippet)}</p>}
        </div>
      </div>
      <div className="flex h-10 items-center gap-2 pt-1 pr-11 pl-1">
        {(thread.running || thread.unread) && <span aria-hidden className="grid size-4 place-items-center"><Mark running={thread.running} /></span>}
        <h3 className="min-w-0 flex-1 truncate font-medium">{thread.title}</h3>
      </div>
      <button type="button" data-card={thread.id} aria-label={[text.open(thread.title), thread.running ? text.running : thread.unread ? text.unread : ""].filter(Boolean).join(", ")} onClick={() => state.open(thread.id)} className="absolute inset-0 cursor-pointer rounded-field outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      <span className="absolute right-0 bottom-0 z-1"><ActionMenu label={thread.title} actions={threadActions(state, thread)} /></span>
    </li>
  )
}

/** A small square before the name: spinning means answering, still means there is a new message. */
function Mark({ running }: { running?: boolean }) {
  return <span className={cn("size-2.5 rounded-xs bg-signal transition duration-350 ease-spring starting:scale-0 motion-reduce:transition-none motion-reduce:animate-none", running && "animate-spin")} />
}
