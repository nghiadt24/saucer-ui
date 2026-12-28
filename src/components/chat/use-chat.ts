import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import type { PromptFile, PromptInputProps } from "@/components/prompt-input/prompt-input"

/** Something the AI made: a post, an image, a table, a web page. */
export type ChatResult = { id: string; title: string; note?: string; content: ReactNode }

export type ChatMessage = {
  id: string
  from: "user" | "ai"
  /** Markdown. While the text is streaming, just pass what has arrived. */
  text: string
  files?: PromptFile[]
  /** What the AI did before answering, in order. */
  steps?: { name: string; done?: boolean }[]
  sources?: { title: string; href: string }[]
  result?: ChatResult
  /** The user pressed stop, or the connection dropped halfway. */
  ended?: "stopped" | "failed"
}

export type ChatProps = {
  messages: ChatMessage[]
  onSend: (prompt: { text: string; files: PromptFile[]; modelId?: string }) => void
  /** running: the AI is answering. error: the last message has not been sent. */
  status?: PromptInputProps["status"]
  onStop?: () => void
  /** Answers the last question again, or resends the one that failed. */
  onRetry?: () => void
  onRate?: (id: string, rating: "good" | "bad") => void
  /** Shown when there are no messages yet. Pressing a suggestion sends it right away. */
  welcome: { title: string; ideas?: string[] }
  /** A notice right above the composer. */
  banner?: ReactNode
  /** The rest of the composer: model, quota, files, placeholder text. */
  prompt?: Omit<PromptInputProps, "value" | "defaultValue" | "onValueChange" | "onSubmit" | "onStop" | "onRetry" | "status" | "className">
  className?: string
}

type Turn = { id: string; question?: ChatMessage; answers: ChatMessage[] }

/** Each question goes with its answers. If the AI speaks first, that turn has no question. */
export function turnsOf(messages: ChatMessage[]): Turn[] {
  const turns: Turn[] = []
  for (const m of messages) {
    if (m.from === "user") turns.push({ id: m.id, question: m, answers: [] })
    else if (turns.length) turns.at(-1)!.answers.push(m)
    else turns.push({ id: m.id, answers: [m] })
  }
  return turns
}

/** Sticks to the bottom as the text grows. If the reader scrolls up it stops, until they return to the bottom. */
export function useFollow() {
  const scroller = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const stuck = useRef(true)
  const [away, setAway] = useState(false)
  useLayoutEffect(() => {
    const box = scroller.current, inside = content.current
    if (!box || !inside) return
    const settle = () => { if (stuck.current) box.scrollTop = box.scrollHeight }
    let last = box.scrollTop
    const onScroll = () => {
      // Content suddenly growing also moves the bottom away. Only let go when the reader really scrolls up.
      if (box.scrollHeight - box.scrollTop - box.clientHeight < 48) stuck.current = true
      else if (box.scrollTop < last - 1) stuck.current = false
      last = box.scrollTop
      setAway(!stuck.current)
    }
    settle()
    const watch = new ResizeObserver(settle)
    watch.observe(inside)
    watch.observe(box)
    box.addEventListener("scroll", onScroll, { passive: true })
    return () => { watch.disconnect(); box.removeEventListener("scroll", onScroll) }
  }, [])
  const toEnd = (smooth = true) => {
    const box = scroller.current
    if (!box) return
    const calm = !smooth || matchMedia("(prefers-reduced-motion: reduce)").matches
    // Do not stick yet while mid-glide. The scroll event turns it back on at the bottom.
    if (calm) stuck.current = true
    box.scrollTo({ top: box.scrollHeight, behavior: calm ? "auto" : "smooth" })
  }
  /** Brings a question to the top of the frame and stops sticking to the bottom. */
  const toTurn = (id: string) => {
    const box = scroller.current
    const turn = box?.querySelector<HTMLElement>(`[data-turn="${CSS.escape(id)}"]`)
    if (!box || !turn) return
    stuck.current = false
    box.scrollTo({ top: box.scrollTop + turn.getBoundingClientRect().top - box.getBoundingClientRect().top - 16, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }
  return { scroller, content, away, toEnd, toTurn }
}

/** The question being read: the last one that has passed the top third of the frame. */
export function useReading(scroller: RefObject<HTMLElement | null>, ids: string) {
  const [at, setAt] = useState<string>()
  useEffect(() => {
    const box = scroller.current
    if (!box) return
    const find = () => {
      const line = box.getBoundingClientRect().top + box.clientHeight / 3
      const all = [...box.querySelectorAll<HTMLElement>("[data-turn]")]
      const end = box.scrollHeight - box.scrollTop - box.clientHeight < 8
      setAt((end ? all.at(-1) : all.findLast((e) => e.getBoundingClientRect().top <= line) ?? all[0])?.dataset.turn)
    }
    find()
    box.addEventListener("scroll", find, { passive: true })
    return () => box.removeEventListener("scroll", find)
  }, [scroller, ids])
  return at
}

type Block =
  | { kind: "code"; lang: string; text: string }
  | { kind: "head"; text: string }
  | { kind: "text"; text: string }
  | { kind: "list"; ordered: boolean; start: number; items: string[] }
  | { kind: "table"; rows: string[][] }

const FENCE = /^\s*```(.*)$/
const ITEM = /^\s*(?:[-*]|(\d+)[.)])\s+(.*)$/
const HEAD = /^#{1,6}\s+(.*)$/
const ROW = /^\s*\|(.+?)\|?\s*$/

/** Reads the Markdown common in AI answers. An unclosed code block is still a code block, because the text is still arriving. */
export function readMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.split("\n")
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const last = blocks.at(-1)
    const fence = line.match(FENCE)
    if (fence) {
      const code: string[] = []
      while (++i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i])
      blocks.push({ kind: "code", lang: fence[1].trim(), text: code.join("\n") })
      continue
    }
    if (!line.trim()) { blocks.push({ kind: "text", text: "" }); continue }
    const head = line.match(HEAD)
    if (head) { blocks.push({ kind: "head", text: head[1] }); continue }
    const item = line.match(ITEM)
    if (item) {
      const ordered = !!item[1]
      // A blank line between two items does not break the list.
      const list = last?.kind === "text" && !last.text ? blocks.at(-2) : last
      if (list?.kind === "list" && list.ordered === ordered) list.items.push(item[2])
      else blocks.push({ kind: "list", ordered, start: Number(item[1] ?? 1), items: [item[2]] })
      continue
    }
    const row = line.match(ROW)
    if (row) {
      const cells = row[1].split("|").map((c) => c.trim())
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue
      if (last?.kind === "table") last.rows.push(cells)
      else blocks.push({ kind: "table", rows: [cells] })
      continue
    }
    if (last?.kind === "text" && last.text) last.text += `\n${line}`
    else blocks.push({ kind: "text", text: line })
  }
  return blocks.filter((b) => b.kind !== "text" || b.text)
}
