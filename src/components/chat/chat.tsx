import { ArrowDown, ArrowUpRight, Check, ChevronDown, Copy, List, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/button/button"
import { FileChip } from "@/components/file-chip/file-chip"
import { IconButton } from "@/components/icon-button/icon-button"
import { PromptInput, type PromptFile } from "@/components/prompt-input/prompt-input"
import { Sheet } from "@/components/sheet/sheet"
import { Tooltip, TooltipGroup } from "@/components/tooltip/tooltip"
import { press } from "@/lib/motion"
import { Reveal } from "@/lib/reveal"
import { useWide } from "@/lib/use-wide"
import { cn } from "@/lib/utils"
import { useWords } from "@/lib/words"
import { readMarkdown, turnsOf, useFollow, useReading, type ChatMessage, type ChatProps, type ChatResult } from "./use-chat"

export type { ChatMessage, ChatProps, ChatResult } from "./use-chat"

/** A chat that reads like a written page: questions are headings, with no frames. A table of contents jumps back to earlier questions. */
export function Chat(chat: ChatProps) {
  const words = useWords()
  const turns = turnsOf(chat.messages)
  const asked = turns.flatMap((t) => (t.question ? [{ id: t.id, text: t.question.text }] : []))
  const { scroller, content, away, toEnd, toTurn } = useFollow()
  const root = useRef<HTMLDivElement>(null)
  // Enough room for the table of contents to stand next to the text column without touching.
  const wide = useWide(root, 928)
  const at = useReading(scroller, asked.map((t) => t.id).join())
  const running = chat.status === "running"
  const many = asked.length > 1
  const beside = many && wide

  return (
    <div ref={root} className={cn("relative flex h-full min-h-0 flex-col", chat.className)}>
      {many && !wide && <QuestionSheet questions={asked} at={at} go={toTurn} />}
      {beside && (
        <nav aria-label={words.questions} className="absolute top-6 left-4 z-10 max-h-[60%] w-52 overflow-y-auto transition duration-420 ease-pop starting:-translate-x-6 starting:opacity-0 motion-reduce:transition-none">
          <Questions questions={asked} at={at} go={toTurn} />
        </nav>
      )}
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div ref={content} className={cn("mx-auto flex min-h-full max-w-2xl flex-col gap-10 px-5 py-6", beside && "translate-x-24")}>
          {!turns.length && <Welcome welcome={chat.welcome} onSend={chat.onSend} />}
          {turns.map((turn) => {
            const last = turn === turns.at(-1)
            return (
              <section key={turn.id} data-turn={turn.question && turn.id} className="flex flex-col gap-3 transition duration-420 ease-pop starting:translate-y-8 starting:opacity-0 motion-reduce:transition-none">
                {turn.question && <h3 className="text-2xl/8 font-semibold text-pretty wrap-break-word whitespace-pre-line">{turn.question.text}</h3>}
                <Files files={turn.question?.files} />
                {running && last && !turn.answers.length && <Answer live />}
                {turn.answers.map((m) => {
                  const newest = last && m === turn.answers.at(-1)
                  const live = running && newest
                  // While a question has not been sent, retrying is about that question and sits by the composer.
                  const retry = newest && !running && chat.status !== "error" ? chat.onRetry : undefined
                  return (
                    <div key={m.id} className="flex flex-col gap-2">
                      <Answer message={m} live={live} onRetry={retry} />
                      <Tools message={m} live={live} onRetry={retry} onRate={chat.onRate} />
                    </div>
                  )
                })}
              </section>
            )
          })}
        </div>
      </div>
      <Composer chat={chat} away={away} toEnd={toEnd} className={cn("mx-auto w-full max-w-2xl px-3 pb-3", beside && "translate-x-24")} />
    </div>
  )
}

type Asked = { questions: { id: string; text: string }[]; at?: string; go: (id: string) => void }

function Questions({ questions, at, go, tall }: Asked & { tall?: boolean }) {
  return (
    <ol className="flex flex-col">
      {questions.map((q) => (
        <li key={q.id}>
          <button type="button" title={q.text} aria-current={q.id === at ? "true" : undefined} onClick={() => go(q.id)} className={cn("group flex w-full cursor-pointer items-center gap-2 rounded-control px-2 text-start text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:font-medium aria-[current]:text-foreground motion-reduce:transition-none", tall ? "h-11" : "h-9 text-sm")}>
            <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-lg bg-input transition-[width,background-color] duration-350 ease-spring group-hover:w-4 group-aria-[current]:w-6 group-aria-[current]:bg-signal motion-reduce:transition-none" />
            <span className="truncate">{q.text}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

/** Narrow spaces: the table of contents sits in a Sheet and closes after a pick. */
function QuestionSheet({ go, ...rest }: Asked) {
  const words = useWords()
  const [open, setOpen] = useState(false)
  return (
    <div className="flex shrink-0 justify-end px-3 pt-3 pb-1">
      <Sheet side="bottom" title={words.questions} open={open} onOpenChange={setOpen} trigger={<Button><List aria-hidden className="size-4.5" />{words.questions}</Button>}>
        <nav aria-label={words.questions} className="px-3"><Questions {...rest} tall go={(id) => { setOpen(false); go(id) }} /></nav>
      </Sheet>
    </div>
  )
}

/** The bottom part: the button to the latest message, the notice and the composer. If sending fails, the text goes back into the box. */
function Composer({ chat, away, toEnd, className }: { chat: ChatProps; away: boolean; toEnd: (smooth?: boolean) => void; className?: string }) {
  const words = useWords()
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  const failed = chat.status === "error"
  const [was, setWas] = useState(failed)
  if (failed !== was) {
    setWas(failed)
    if (failed && !text) setText(sent)
  }
  const stop = () => {
    // Stopped before the question was taken: it goes back into the box.
    if (!text && chat.messages.findLast((m) => m.from === "user")?.text !== sent) setText(sent)
    chat.onStop?.()
  }
  return (
    <div className={cn("shrink-0", className)}>
      <span role="status" className="sr-only">{chat.status === "running" ? words.answering : chat.messages.at(-1)?.from === "ai" ? words.answered : ""}</span>
      <Reveal open={away}>
        <div className="flex justify-center pb-2"><Button onClick={() => toEnd()}><ArrowDown aria-hidden className="size-4.5" />{words.toLatest}</Button></div>
      </Reveal>
      {chat.banner && <div className="pb-2">{chat.banner}</div>}
      <PromptInput
        {...chat.prompt}
        value={text}
        onValueChange={setText}
        status={chat.status}
        onStop={stop}
        onRetry={failed && chat.onRetry ? () => { setText((now) => (now === sent ? "" : now)); chat.onRetry!() } : undefined}
        onSubmit={(prompt) => {
          setSent(prompt.text)
          setText("")
          toEnd(false)
          chat.onSend(prompt)
        }}
      />
    </div>
  )
}

function Welcome({ welcome, onSend }: Pick<ChatProps, "welcome" | "onSend">) {
  return (
    <div className="flex flex-1 flex-col justify-end gap-5 pb-4">
      <h2 className="text-2xl font-semibold text-balance transition duration-500 ease-pop starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none">{welcome.title}</h2>
      {!!welcome.ideas?.length && (
        <ul className="-mx-3 flex flex-col">
          {welcome.ideas.map((idea, i) => (
            <li key={idea} style={{ transitionDelay: `${80 + i * 60}ms` }} className="transition duration-420 ease-pop starting:translate-y-6 starting:opacity-0 motion-reduce:transition-none">
              <button type="button" onClick={() => onSend({ text: idea, files: [] })} className={cn(press, "group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control px-3 py-2 text-start text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-98")}>
                <span className="min-w-0 flex-1 text-pretty">{idea}</span>
                <ArrowUpRight aria-hidden className="size-4.5 shrink-0 transition-transform duration-300 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Files({ files }: { files?: PromptFile[] }) {
  if (!files?.length) return null
  return <ul className="flex flex-wrap gap-2">{files.map((f) => <li key={f.id} className="min-w-0"><FileChip name={f.name} className="border bg-card" /></li>)}</ul>
}

/** One line, always the same height: the name of the current step, then the number of steps when done. Press it to see them all. */
function Steps({ steps = [], live }: { steps?: ChatMessage["steps"]; live: boolean }) {
  const words = useWords()
  const [open, setOpen] = useState(false)
  const now = live ? steps.find((s) => !s.done) : undefined
  const label = live ? now?.name ?? words.thinking : words.steps(steps.length)
  const line = (
    <>
      <span aria-hidden className="grid size-5 shrink-0 place-items-center *:[grid-area:1/1]">
        <span className={cn("size-2.5 rounded-sm bg-signal transition duration-350 ease-pop motion-reduce:transition-none motion-reduce:animate-none", live ? "animate-spin" : "scale-0")} />
        <Check strokeWidth={2.6} className={cn("size-4 text-success transition duration-350 ease-spring motion-reduce:transition-none", live && "scale-0 -rotate-45")} />
      </span>
      <span key={label} className="truncate transition duration-350 ease-pop starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none">{label}</span>
    </>
  )
  const row = "flex h-8 max-w-full items-center gap-2 text-sm text-muted-foreground"
  if (!steps.length) return <p className={row}>{line}</p>
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(row, "cursor-pointer rounded-lg pr-1 outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none")}>
        {line}
        <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform duration-350 ease-spring motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      <Reveal open={open}>
        <ol className="flex flex-col gap-1.5 py-2 pl-7 text-sm text-muted-foreground">
          {steps.map((s) => <li key={s.name} className={cn(s === now && "font-medium text-foreground")}>{s.name}</li>)}
        </ol>
      </Reveal>
    </div>
  )
}

/** The text of one answer, with the step line above and a notice if it was cut off. */
function Answer({ message, live, onRetry }: { message?: ChatMessage; live: boolean; onRetry?: () => void }) {
  const words = useWords()
  const { text = "", steps, ended, result } = message ?? {}
  const working = live && (!text || !!steps?.some((s) => !s.done))
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {(working || !!steps?.length) && <Steps steps={steps} live={working} />}
      {text && <RichText text={text} />}
      {result && <ResultCard result={result} />}
      {ended && (
        <p className={cn("flex min-h-10 flex-wrap items-center gap-x-3 text-sm", ended === "failed" ? "text-destructive" : "text-muted-foreground")}>
          {ended === "failed" ? words.cutShort : words.stopped}
          {onRetry && <Button onClick={onRetry}><RotateCcw aria-hidden className="size-4" />{words.answerAgain}</Button>}
        </p>
      )}
    </div>
  )
}

/** The row under an answer. While answering the row keeps its space, and the buttons show when done. */
function Tools({ message, live, onRetry, onRate }: { message: ChatMessage; live: boolean; onRetry?: () => void; onRate?: ChatProps["onRate"] }) {
  const words = useWords()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState<"good" | "bad">()
  const { sources = [] } = message
  const rate = (next: "good" | "bad") => { setRating(next); onRate?.(message.id, next) }
  const icon = "size-4.5! transition duration-320 ease-spring motion-reduce:transition-none"
  return (
    <div inert={live} className={cn("-mx-3 transition-opacity duration-300 motion-reduce:transition-none", live && "opacity-0")}>
      <div className="flex min-h-10 items-center gap-1">
        {sources.length > 0 && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(press, "flex h-10 cursor-pointer items-center gap-1.5 rounded-control px-3 text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring")}>
            {words.sources(sources.length)}
            <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-350 ease-spring motion-reduce:transition-none", open && "rotate-180")} />
          </button>
        )}
        <TooltipGroup side="bottom">
          <div className="ml-auto flex">
            {message.text && <CopyButton text={message.text} />}
            {onRate && <Tooltip><IconButton aria-label={words.good} aria-pressed={rating === "good"} onClick={() => rate("good")} className="cursor-pointer aria-pressed:text-foreground"><ThumbsUp aria-hidden className={cn(icon, rating === "good" && "-rotate-12 fill-current/20")} /></IconButton></Tooltip>}
            {onRate && <Tooltip><IconButton aria-label={words.bad} aria-pressed={rating === "bad"} onClick={() => rate("bad")} className="cursor-pointer aria-pressed:text-foreground"><ThumbsDown aria-hidden className={cn(icon, rating === "bad" && "-rotate-12 fill-current/20")} /></IconButton></Tooltip>}
            {onRetry && !message.ended && <Tooltip><IconButton aria-label={words.answerAgain} onClick={onRetry} className="group cursor-pointer"><RotateCcw aria-hidden className="size-4.5! transition-transform duration-350 ease-spring group-hover:-rotate-45 motion-reduce:transition-none" /></IconButton></Tooltip>}
          </div>
        </TooltipGroup>
      </div>
      <Reveal open={open}>
        <ol className="flex flex-col pb-1">
          {sources.filter((s) => /^https?:/.test(s.href)).map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noreferrer" className="group flex min-h-10 items-center gap-3 rounded-control px-3 text-sm outline-none transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
                <span className="min-w-0 flex-1 truncate font-medium">{s.title}</span>
                <span className="shrink-0 text-muted-foreground">{new URL(s.href).hostname.replace(/^www\./, "")}</span>
              </a>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  )
}

/** The result sits right inside the answer. */
function ResultCard({ result }: { result: ChatResult }) {
  return (
    <figure className="overflow-clip rounded-field border bg-card shadow-1 transition duration-500 ease-pop starting:translate-y-6 starting:scale-96 starting:opacity-0 motion-reduce:transition-none">
      <figcaption className="px-4 pt-3 pb-2 font-semibold">{result.title}{result.note && <span className="block text-sm font-normal text-muted-foreground">{result.note}</span>}</figcaption>
      {result.content}
    </figure>
  )
}

/** Bold text, inline code, links. Only http and https links open. The rest show as plain text. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/).map((part, i) => {
    if (part.startsWith("**") && part.length > 4) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    if (part.startsWith("`") && part.length > 2) return <code key={i} className="rounded-lg bg-muted px-1.5 py-0.5 font-mono text-sm">{part.slice(1, -1)}</code>
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="rounded-lg text-signal-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">{link[1]}</a>
    return part
  })
}

const enter = "transition duration-420 ease-soft starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"

function RichText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 leading-7 wrap-break-word">
      {readMarkdown(text).map((b, i) => {
        if (b.kind === "code") return <Code key={i} lang={b.lang} text={b.text} />
        if (b.kind === "head") return <h3 key={i} className={cn("pt-1 text-lg/7 font-semibold text-balance", enter)}>{inline(b.text)}</h3>
        if (b.kind === "text") return <p key={i} className={cn("text-pretty whitespace-pre-line", enter)}>{inline(b.text)}</p>
        if (b.kind === "table") return (
          <div key={i} className={cn("overflow-x-auto", enter)}>
            <table className="w-full text-sm">
              <thead><tr className="border-b text-start text-muted-foreground">{b.rows[0].map((c, j) => <th key={j} className="py-2 pr-4 text-start font-medium whitespace-nowrap">{inline(c)}</th>)}</tr></thead>
              <tbody>{b.rows.slice(1).map((r, j) => <tr key={j} className="border-b last:border-0">{r.map((c, k) => <td key={k} className="min-w-24 py-2 pr-4 align-top tabular-nums">{inline(c)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )
        const List = b.ordered ? "ol" : "ul"
        return (
          <List key={i} start={b.ordered ? b.start : undefined} className={cn("flex flex-col gap-1.5 pl-6 marker:text-muted-foreground", b.ordered ? "list-decimal" : "list-disc", enter)}>
            {b.items.map((item, j) => <li key={j} className="pl-1 text-pretty">{inline(item)}</li>)}
          </List>
        )
      })}
    </div>
  )
}

function Code({ lang, text }: { lang: string; text: string }) {
  return (
    <div className={cn("overflow-clip rounded-control border bg-muted", enter)}>
      <div className="flex h-10 items-center justify-between pl-4 text-sm text-muted-foreground">{lang || <span />}<CopyButton text={text} /></div>
      <pre tabIndex={0} className="overflow-x-auto px-4 pb-4 font-mono text-sm/6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"><code>{text}</code></pre>
    </div>
  )
}

/** Turns into a tick for a moment after copying. If the browser blocks it, it does not claim to have copied. */
function CopyButton({ text }: { text: string }) {
  const words = useWords()
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch { return }
    clearTimeout(timer.current)
    setDone(true)
    timer.current = setTimeout(() => setDone(false), 1600)
  }
  const swap = "size-4.5! [grid-area:1/1] transition duration-320 ease-spring motion-reduce:transition-none"
  return (
    <Tooltip>
      <IconButton aria-label={done ? words.copied : words.copy} onClick={copy} className="cursor-pointer">
        <Copy aria-hidden className={cn(swap, done && "scale-50 opacity-0")} />
        <Check aria-hidden className={cn(swap, "text-success", !done && "scale-50 -rotate-45 opacity-0")} />
      </IconButton>
    </Tooltip>
  )
}
