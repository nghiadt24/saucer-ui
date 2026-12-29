import { CloudOff, Download, MessageSquareOff, RotateCcw, SquarePen } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { Chat, type ChatMessage, type ChatResult } from "@/components/chat/chat"
import { EmptyState } from "@/components/empty-state/empty-state"
import { Loading } from "@/components/loading/loading"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { promptOf } from "./thread-actions"
import type { ChatState } from "./use-chat-screen"

const KEEP = 6

/** Recently opened chats are stacked in one place, and only the open one shows. So half typed text and the reading position are still there on return. */
export function ChatPanes({ state, shown }: { state: ChatState; shown: string }) {
  const [recent, setRecent] = useState([shown])
  if (recent[0] !== shown) setRecent([shown, ...recent.filter((r) => r !== shown)].slice(0, KEEP))
  const alive = recent.filter((r) => r === shown || state.threads.some((t) => t.id === r)).toSorted()
  return (
    <div className="grid h-full min-h-0 min-w-0 *:[grid-area:1/1]">
      {alive.map((id) => (
        <div key={id} data-pane={id} inert={id !== shown} className={cn("h-full min-h-0 min-w-0", id !== shown && "invisible")}>
          <Pane state={state} id={id} />
        </div>
      ))}
    </div>
  )
}

function Pane({ state, id }: { state: ChatState; id: string }) {
  const { text, status = "ready", openId, onLoad } = state
  const words = useWords()
  const thread = state.threads.find((t) => t.id === id)
  const bare = id === openId && !!thread && !thread.messages
  // Not when `failed` clears: the retry button has already called `onLoad`.
  useEffect(() => { if (bare && !thread?.failed) onLoad?.(id) }, [bare, id]) // eslint-disable-line react-hooks/exhaustive-deps
  const again = (onSelect: () => void) => [{ id: "again", name: words.retry, icon: <RotateCcw />, onSelect }]
  if (!thread) {
    if (status === "failed") return <Middle><EmptyState icon={<CloudOff />} title={text.loadFailed} note={text.checkConnection} actions={again(() => state.onRetry?.())} /></Middle>
    // Just deleted and heading back to the home page: leave it blank, do not report it missing.
    if (status === "ready") return id === openId && <Middle><EmptyState icon={<MessageSquareOff />} title={text.missing} note={text.missingNote} actions={[{ id: "new", name: text.create, icon: <SquarePen />, onSelect: state.create }]} /></Middle>
  }
  if (thread?.failed) return <Middle><EmptyState icon={<CloudOff />} title={text.threadFailed} note={text.checkConnection} actions={again(() => onLoad?.(id))} /></Middle>
  if (!thread?.messages) return <div className="mx-auto w-full max-w-2xl p-5"><Loading loading label={text.loading} shape="row" count={4}>{null}</Loading></div>
  const messages: ChatMessage[] = thread.messages.map((m) => (m.result ? { ...m, result: withDownload(state, m.result) } : m))
  const posting = state.sending[id]
  return (
    <Chat
      messages={messages} status={state.locked ? "disabled" : posting === "failed" ? "error" : posting === "busy" || thread.running ? "running" : "idle"}
      onSend={(prompt) => void state.send(id, prompt)} onStop={() => state.stop(id)} onRetry={() => state.again(id)}
      onRate={state.onRate && ((message, rating) => state.onRate?.(id, message, rating))}
      welcome={state.welcome} banner={state.banner} prompt={promptOf(state, id)}
    />
  )
}

function Middle({ children }: { children: ReactNode }) {
  return <div className="grid h-full place-items-center overflow-y-auto p-4">{children}</div>
}

/** The result sits right inside the answer, with a download button. */
function withDownload({ text, onDownload }: ChatState, result: ChatResult): ChatResult {
  if (!onDownload) return result
  return { ...result, content: <>{result.content}<div className="flex justify-end p-2 pt-0"><Button onClick={() => onDownload(result)}><Download aria-hidden className="size-4.5" />{text.download}</Button></div></> }
}
