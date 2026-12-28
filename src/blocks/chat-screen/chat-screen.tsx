import { ArrowLeft, FileText, Shapes } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { ActionMenu } from "@/components/action-menu/action-menu"
import { Button } from "@/components/button/button"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { ChatFinder, RenameChat } from "./chat-dialogs"
import { ChatHome } from "./chat-home"
import { ChatPanes } from "./chat-panes"
import { threadActions } from "./thread-actions"
import type { ChatScreenProps, Thread } from "./thread"
import { useChatScreen } from "./use-chat-screen"

/** The home page is the question box and past chats, each peeking out what was made. Opening a chat makes it rise to fill the page. */
export function ChatScreen(props: ChatScreenProps) {
  const state = useChatScreen(props)
  const { text, threads, openId, brand, takeAsked } = state
  const [finding, setFinding] = useState(false)
  // On the way back the chat page is still fading, so the chat just closed must still be shown.
  const [shown, setShown] = useState(openId)
  if (openId !== null && openId !== shown) setShown(openId)
  const thread = threads.find((t) => t.id === shown)
  const home = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const inside = openId !== null
  // Opening straight from a link does not grab focus. Focus only moves when the user goes in or comes back.
  const was = useRef(openId)
  useEffect(() => {
    if (was.current === openId) return
    const card = was.current && home.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(was.current)}"]`)
    was.current = openId
    // A question sent from the home page carries on in the chat, so keep the caret in the composer.
    const box = takeAsked() === openId && page.current?.querySelector<HTMLElement>("[data-pane]:not([inert]) textarea")
    ;(openId === null ? card || home.current : box || back.current)?.focus({ preventScroll: true })
  }, [openId]) // eslint-disable-line react-hooks/exhaustive-deps
  const jump = (turn: string) => page.current?.querySelector(`[data-pane]:not([inert]) [data-turn="${CSS.escape(turn)}"]`)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  const made = resultsOf(thread)
  // Both layers are always in the page, but only the one in view may hold the main heading.
  const Title = inside ? "h1" : "p"
  const layer = "[grid-area:1/1] min-h-0 min-w-0 transition duration-380 ease-pop motion-reduce:transition-none"
  return (
    <div className="grid h-full min-h-0 overflow-clip bg-background">
      <div ref={home} tabIndex={-1} inert={inside} className={cn(layer, "overflow-y-auto outline-none", inside && "invisible scale-97 opacity-0 duration-180")}>
        <ChatHome state={state} onFind={() => setFinding(true)} />
      </div>
      <div ref={page} inert={!inside} className={cn(layer, "flex flex-col", !inside && "invisible translate-y-16 opacity-0 duration-180")}>
        <header className="flex h-14 shrink-0 items-center gap-1 px-2 sm:px-4">
          <button ref={back} type="button" aria-label={text.back} onClick={state.create} className={cn(press, "group grid size-10 shrink-0 cursor-pointer place-items-center rounded-control text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}>
            <ArrowLeft aria-hidden className="size-5 transition-transform duration-300 ease-spring group-hover:-translate-x-0.5 motion-reduce:transition-none" />
          </button>
          <Title className="min-w-0 flex-1 truncate font-medium">{thread?.title ?? brand.name}</Title>
          {made.length > 1 && <ActionMenu label={text.made} actions={made.map((m) => ({ id: m.id, name: m.title, icon: <FileText />, onSelect: () => jump(m.turn) }))} trigger={<Button><Shapes aria-hidden className="size-4.5" />{text.made}</Button>} />}
          {thread && <ActionMenu label={thread.title} actions={threadActions(state, thread)} />}
        </header>
        <div className="min-h-0 flex-1">{shown !== null && <ChatPanes state={state} shown={shown} />}</div>
      </div>
      <ChatFinder state={state} open={finding} onOpenChange={setFinding} />
      <RenameChat state={state} />
    </div>
  )
}

/** The things made in a chat, each with the question before it to jump to. */
function resultsOf(thread?: Thread) {
  let turn = ""
  return (thread?.messages ?? []).flatMap((m) => {
    if (m.from === "user") turn = m.id
    return m.result ? [{ id: m.result.id, title: m.result.title, turn }] : []
  })
}
