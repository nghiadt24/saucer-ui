import { useEffect, useRef, useState, type ComponentType } from "react"
import { Button } from "@/components/button/button"
import { Banner } from "@/components/banner/banner"
import blossom from "@/site/photos/blossom.webp"
import bottles from "@/site/photos/bottles.webp"
import cups from "@/site/photos/cups.webp"
import room from "@/site/photos/room.webp"
import type { ChatMessage, ChatProps, ChatResult } from "./use-chat"

const nothing = () => {}
const letter: ChatResult = {
  id: "letter", title: "Year-end meeting invite", note: "Draft, 96 words",
  content: (
    <div className="flex flex-col gap-3 px-4 pb-3 leading-7">
      <p>Hi everyone,</p>
      <p className="text-pretty">We're holding our year-end meeting this Friday at 3 pm in the big room on the third floor. It runs ninety minutes, with tea and cake.</p>
      <p className="text-pretty">Each team gets three minutes: one thing that went best this year, and one thing to do differently. No slides needed.</p>
      <p className="text-pretty">If you can't make it, tell me before Thursday and I'll record the meeting.</p>
      <p>See you all there,<br />Ava</p>
    </div>
  ),
}
const shots: ChatResult = {
  id: "shots", title: "Photos for the shop page", note: "Four photos",
  content: <div className="grid grid-cols-2 gap-1 px-1 pb-1">{[cups, bottles, room, blossom].map((s) => <img key={s} src={s} alt="" className="aspect-4/3 w-full rounded-control object-cover" />)}</div>,
}
const talk: ChatMessage[] = [
  { id: "q1", from: "user", text: "Write an email inviting the whole company to the year-end meeting, keep it casual" },
  { id: "a1", from: "ai", text: "I kept it short so people can read it in a minute. Three things come right at the top: **time, place, what to prepare**.", result: letter },
  { id: "q2", from: "user", text: "Help me compare the three meeting rooms in this file", files: [{ id: "f", name: "meeting-room-quotes.pdf" }] },
  {
    id: "a2", from: "ai",
    steps: [{ name: "Read meeting-room-quotes.pdf", done: true }, { name: "Find reviews of each place", done: true }, { name: "Compare hourly prices", done: true }],
    text: "Go with the **Lotus room**. It seats 40, costs less than the Cloud room and already has speakers.\n\n| Room | Seats | Price per hour |\n|---|---|---|\n| Lotus | 45 | $60 |\n| Cloud | 40 | $75 |\n| Wind | 30 | $52 |\n\nBefore booking, ask two things:\n\n1. Does the price include tea and cake\n2. Is the deposit lost if we change the date 48 hours ahead",
    sources: [{ title: "Lotus meeting room, guest reviews", href: "https://example.com/lotus" }, { title: "Meeting room price list, downtown", href: "https://example.org/prices" }],
  },
]
const code: ChatMessage[] = [
  { id: "q", from: "user", text: "Write a function that strips accents to make URL slugs" },
  { id: "a", from: "ai", text: "Split the accents from the letters, then drop them. The letter `đ` needs its own replace because it is not an accented letter.\n\n```ts\nexport function slug(name: string) {\n  return name.normalize(\"NFD\").replace(/[\\u0300-\\u036f]/g, \"\").replace(/đ/gi, \"d\").toLowerCase().trim().replace(/[^a-z0-9]+/g, \"-\")\n}\n```\n\nFor example `Đà Nẵng cafés` becomes `da-nang-cafes`." },
]
const models = [{ id: "fast", name: "Fast", hint: "Quick answers, wording fixes" }, { id: "deep", name: "Deep thinking", hint: "Long analysis, many steps" }]
const frame = "h-180 overflow-clip rounded-tray border bg-background"
export const base: ChatProps = {
  messages: [], onSend: nothing, onStop: nothing, onRetry: nothing, onRate: nothing, className: frame,
  welcome: { title: "What are we doing today?", ideas: ["Write an email for the year-end meeting", "Pick four photos for the shop page", "Schedule next week's posts"] },
  prompt: { models, modelId: "fast", placeholder: "Ask a follow up or give a task" },
}
const low = <Banner title="5 questions left for today" meter={0.9} action={<Button>Upgrade</Button>} onClose={nothing} />

export const states: { name: string; props: ChatProps }[] = [
  { name: "Mid conversation", props: { ...base, messages: talk } },
  { name: "No messages yet", props: { ...base, banner: low } },
  { name: "Working, no text yet", props: { ...base, status: "running", messages: [...talk.slice(0, 3), { id: "w", from: "ai", text: "", steps: [{ name: "Read meeting-room-quotes.pdf", done: true }, { name: "Find reviews of each place" }] }] } },
  { name: "With code", props: { ...base, messages: code } },
  { name: "Cut off midway", props: { ...base, messages: [talk[2], { id: "x", from: "ai", text: "Go with the **Lotus room**. It seats 40, costs less", ended: "failed" }] } },
  { name: "Could not send", props: { ...base, status: "error", messages: talk.slice(0, 2) } },
]

type Script = { steps?: string[]; text: string; result?: ChatResult; sources?: ChatMessage["sources"] }
const answer = (text: string): Script =>
  /email|letter/i.test(text) ? { text: talk[1].text, result: letter }
    : /photo|picture|image/i.test(text) ? { steps: ["Look through your photos", "Pick photos with matching colors"], text: "These four share one light source, so they sit well side by side. Put the ceramic cups at the top of the page since they have the most color.", result: shots }
      : { steps: ["Read the request", "Find sources", "Write the answer"], text: `## Ideas for next week\n\nI split them by what customers tend to do during the day:\n\n- **Tuesday, 11 am**: one new product photo, ask which color they like\n- **Thursday, 8 pm**: a story from the workshop, told in three sentences\n- **Saturday, 9 am**: a customer's photo, ask permission before posting\n\nDon't post more than three times a week at first. Posting steadily matters more than posting a lot, because customers get used to your hours.\n\nAfter two weeks, check which post was saved the most, then make more of that kind.`, sources: talk[3].sources }

/** Fakes a server: runs each step, then lets the text out bit by bit. */
export function useDemo(start: ChatMessage[] = []) {
  const [messages, setMessages] = useState(start)
  const [status, setStatus] = useState<ChatProps["status"]>("idle")
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const count = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const patch = (id: string, next: Partial<ChatMessage>) => setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...next } : m)))
  const reply = (question: string) => {
    const id = `demo-${++count.current}`
    const { steps = [], text, result, sources } = answer(question)
    let tick = 0
    setStatus("running")
    timer.current = setInterval(() => {
      tick++
      const step = Math.floor(tick / 22)
      if (tick === 12) setMessages((all) => [...all, { id, from: "ai", text: "" }])
      if (tick < 12) return
      if (step < steps.length) return patch(id, { steps: steps.map((name, i) => ({ name, done: i < step })) })
      const shown = (tick - steps.length * 22) * 5
      patch(id, { steps: steps.map((name) => ({ name, done: true })), text: text.slice(0, Math.max(1, shown)) })
      if (shown < text.length) return
      clearInterval(timer.current)
      patch(id, { result, sources })
      setStatus("idle")
    }, 40)
  }
  return {
    messages, status,
    onSend: ({ text, files }: { text: string; files: ChatMessage["files"] }) => {
      setMessages((all) => [...all, { id: `ask-${++count.current}`, from: "user", text, files }])
      reply(text)
    },
    onStop: () => {
      clearInterval(timer.current)
      setMessages((all) => all.map((m, i) => (i === all.length - 1 && m.from === "ai" ? { ...m, ended: "stopped" } : m)))
      setStatus("idle")
    },
    onRetry: () => {
      const ask = messages.findLast((m) => m.from === "user")
      setMessages((all) => all.slice(0, all.findLastIndex((m) => m.from === "user") + 1))
      reply(ask?.text ?? "")
    },
  }
}
export { talk }

export function Live({ component: Chat }: { component: ComponentType<ChatProps> }) {
  const demo = useDemo()
  return <Chat {...base} {...demo} />
}
