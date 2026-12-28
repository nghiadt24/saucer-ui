import type { ChatMessage, ChatResult } from "@/components/chat/chat"
import type { DemoAnswer, DemoChats } from "./use-demo-chats"

const letter = (id: string, short = false): ChatResult => ({
  id, title: short ? "Meeting invite, short version" : "Year-end meeting invite", note: short ? "31 words" : "64 words",
  content: (
    <div className="flex flex-col gap-3 px-4 pb-4 leading-7">
      <p>Hi everyone,</p>
      <p className="text-pretty">The meeting is this Friday at 3 pm in the big room on the third floor.{short ? " Each team gets three minutes to share its best work of the year." : " It takes an hour and a half, with tea and cake."}</p>
      {!short && <p className="text-pretty">Each team gets three minutes: one thing that went well this year, and one thing to do differently. No slides needed.</p>}
      {!short && <p className="text-pretty">If that does not work for you, tell me by Thursday and I will record it.</p>}
      <p>See you there,<br />Ava</p>
    </div>
  ),
})
const plan = (id: string): ChatResult => ({
  id, title: "Next week's posts", note: "Three posts",
  content: (
    <ul className="flex flex-col px-4 pb-3">
      {[["Tuesday, 11 am", "Photos of the new cups, ask which color people like"], ["Thursday, 8 pm", "A story from the workshop, three sentences"], ["Saturday, 9 am", "A customer's photo, with their permission"]].map(([when, what]) => (
        <li key={when} className="border-b py-3 last:border-0"><p className="font-medium">{when}</p><p className="text-pretty text-muted-foreground">{what}</p></li>
      ))}
    </ul>
  ),
})

function answer(ask: string, id: string): DemoAnswer {
  if (/short/i.test(ask)) return { text: "I kept the time, the place and what to prepare, and cut the rest.", result: letter(id, true) }
  if (/email|invite|letter/i.test(ask)) return { text: "I kept it short enough to read in a minute. Three things come first: **when, where and what to prepare**.", result: letter(id) }
  if (/post|week|plan/i.test(ask)) return { steps: ["Reading past posts", "Picking times people open them"], text: "I matched each post to what customers tend to do that day. Three a week keeps the rhythm without running out of ideas.", result: plan(id) }
  return { steps: ["Reading your request", "Writing the answer"], text: "Start with what customers ask most. Collect this month's questions and the **top three** usually make up more than half.\n\n- Write an answer for each of the three\n- Put them on the product page\n- Count again next month" }
}

const ask = (id: string, text: string): ChatMessage => ({ id, from: "user", text })
const reply = (id: string, text: string, result?: ChatResult): ChatMessage => ({ id, from: "ai", text, result })

export const demoChats: DemoChats = {
  answer,
  threads: [
    { id: "invite", title: "Year-end meeting invite", snippet: "No need. The more a letter asks for, the less people remember.", cover: letter("cover-1").content },
    { id: "posts", title: "Next week's posts", snippet: "Three a week keeps the rhythm without running out of ideas.", cover: plan("cover-2").content, unread: true },
    { id: "slug", title: "Turn names into links", snippet: "Split the accents from the letters, drop them, then replace the spaces." },
    { id: "rooms", title: "Compare three meeting rooms for forty people downtown", snippet: "The Lotus Room fits forty and costs the least, but you have to book two weeks ahead." },
    { id: "exchange", title: "Reply to an exchange request", snippet: "Apologize first, then offer two ways out: a new one within three days, or a refund today." },
    { id: "names", title: "Name the new cups", snippet: "Five names from the glaze colors: Early Rain, Blue Smoke, Tea Leaf, Warm Earth, Salt Frost." },
  ],
  messages: {
    invite: [ask("i1", "Write an email inviting everyone to the year-end meeting, keep it warm"), reply("i2", "I kept it short enough to read in a minute. Three things come first: **when, where and what to prepare**.", letter("letter-1")), ask("i3", "Should I tell them to bring anything?"), reply("i4", "No need. The more a letter asks for, the less people remember. Three minutes per team is the one thing you really need.")],
    posts: [ask("p1", "Plan next week's posts"), reply("p2", "Three a week keeps the rhythm without running out of ideas.", plan("plan-1"))],
    slug: [ask("s1", "Write a function that turns names into links"), reply("s2", "Split the accents from the letters, drop them, then replace the spaces.\n\n```ts\nexport const slug = (name: string) =>\n  name.normalize(\"NFD\").replace(/[\\u0300-\\u036f]/g, \"\").trim().toLowerCase().replace(/\\s+/g, \"-\")\n```")],
  },
}
