import type { DemoAnswer, DemoChats } from "@/blocks/chat-screen/use-demo-chats"
import type { Thread } from "@/blocks/chat-screen/thread"
import type { ChatMessage, ChatResult } from "@/components/chat/chat"
import blossom from "@/site/photos/blossom.webp"
import bottles from "@/site/photos/bottles.webp"
import cups from "@/site/photos/cups.webp"
import room from "@/site/photos/room.webp"

const letter = (id: string, short = false): ChatResult => ({
  id, title: short ? "Meeting email, short version" : "Year-end meeting email", note: short ? "42 words" : "96 words",
  content: (
    <div className="flex flex-col gap-3 px-4 pb-4 leading-7">
      <p>Hi everyone,</p>
      <p className="text-pretty">This Friday at 3 pm we wrap up the year in the big room on floor 3.{short ? " Each team gets three minutes on the best thing it did this year." : " It runs an hour and a half, with tea and cake."}</p>
      {!short && <p className="text-pretty">Each team gets three minutes: the best thing it did this year, and one thing it would do differently. No slides needed.</p>}
      {!short && <p className="text-pretty">If you can't make it, tell me before Thursday and I will record the meeting.</p>}
      <p>See you all there,<br />Ava</p>
    </div>
  ),
})
const shots = (id: string): ChatResult => ({ id, title: "Photos for the shop page", note: "Four photos", content: <div className="grid grid-cols-2 gap-1 px-1 pb-1">{[cups, bottles, room, blossom].map((s) => <img key={s} src={s} alt="" className="aspect-4/3 w-full rounded-control object-cover" />)}</div> })
const plan = (id: string): ChatResult => ({
  id, title: "Next week's post schedule", note: "Three posts",
  content: <ul className="flex flex-col px-4 pb-3">{[["Tuesday, 11 am", "New cup set, ask which color people like"], ["Thursday, 8 pm", "Behind the scenes at the studio, three lines"], ["Saturday, 9 am", "A customer's photo, ask before posting"]].map(([when, what]) => <li key={when} className="border-b py-3 last:border-0"><p className="font-medium">{when}</p><p className="text-pretty text-muted-foreground">{what}</p></li>)}</ul>,
})

function answer(ask: string, id: string): DemoAnswer {
  if (/short/i.test(ask)) return { text: "I kept the time, the place and what to prepare, and cut the rest.", result: letter(id, true) }
  if (/email|letter/i.test(ask)) return { text: "I kept it short so everyone reads it in a minute. Three things sit at the top: **time, place, what to prepare**.", result: letter(id) }
  if (/photo|picture/i.test(ask)) return { steps: ["Looking through your photos", "Picking colors that match"], text: "These four share one light source, so they sit well side by side. Put the pottery cups first, they have the most color.", result: shots(id) }
  if (/schedule|week/i.test(ask)) return { steps: ["Looking at past posts", "Picking the hours people read"], text: "I spread them around how customers spend the day. Three posts a week keeps the rhythm without running out of ideas.", result: plan(id) }
  return { steps: ["Reading the request", "Writing the answer"], text: "Start with what customers ask most. Collect a month of questions, the **top three** are usually over half of all messages.\n\n- Write ready answers for those three\n- Put them on the product page\n- Next month, count who still asks" }
}

const q = (id: string, text: string): ChatMessage => ({ id, from: "user", text })
const a = (id: string, text: string, result?: ChatResult): ChatMessage => ({ id, from: "ai", text, result })
/** A chat never opened has no messages yet, as when loading from the server. */
const store: Record<string, ChatMessage[]> = {
  invite: [q("h1", "Write an email inviting the whole company to the year-end meeting, keep it friendly"), a("h2", "I kept it short so everyone reads it in a minute. Three things sit at the top: **time, place, what to prepare**.", letter("letter-1")), q("h3", "Should I remind them to bring anything?"), a("h4", "No need. The more tasks an email has, the fewer people remember. The three minute talk is the only thing you really need from them.")],
  photos: [q("p1", "Pick four photos for the shop page"), a("p2", "These four share one light source, so they sit well side by side.", shots("shots-1"))],
  schedule: [q("l1", "Schedule next week's posts"), a("l2", "Three posts a week keeps the rhythm without running out of ideas.", plan("plan-1"))],
  slug: [q("m1", "Write a function that strips accents to make link names"), a("m2", "Split the accents off the letters and drop them. The letter `ø` needs its own swap.\n\n```ts\nexport const slug = (name: string) =>\n  name.normalize(\"NFD\").replace(/[\\u0300-\\u036f]/g, \"\").replace(/ø/gi, \"o\")\n```")],
}
const rows: [string, string, string][] = [
  ["invite", "Year-end meeting invite", "No need. The more tasks an email has, the fewer people remember."],
  ["photos", "Photos for the shop page", "These four share one light source, so they sit well side by side."],
  ["schedule", "Next week's post schedule", "Three posts a week keeps the rhythm without running out of ideas."],
  ["slug", "A function that strips accents", "Split the accents off the letters and drop them. The letter ø needs its own swap because it has no accent to split."],
  ["rooms", "Compare three meeting rooms for forty people in the city center", "The Lotus room fits 40 people and costs least, but book it two weeks ahead."],
  ["returns", "Reply to a customer asking for an exchange", "Say sorry first, then give two clear choices: a new one within three days, or a refund today."],
  ["names", "Name the new cup set", "Five names taken from the glazes: Early Rain, Blue Smoke, Tea Leaf, Warm Earth, Frost."],
  ["tax", "Explain taxes for a small café", "There are two main charges, based on sales and not profit. Check with an accountant before paying."],
  ["coffee", "Choose a coffee machine for a ten person office", "An automatic one is easiest, anyone can use it. A manual one tastes better but needs a trained hand."],
  ["resume", "Fix the summary on a job application", "Cut the line about passion. Open with what you have done, with numbers."],
  ["interview", "Interview questions for a potter", "Ask about the last failed firing. Someone who does the work can tell you why."],
  ["studio", "Listing to rent out the studio", "Put the size, price and parking in the first line."],
  ["gifts", "Holiday gifts for regular customers", "Two small cups with a handwritten note, under ten dollars each."],
  ["stock", "How to count stock at year end", "Count shelf by shelf, two people each, one reads and one writes."],
]
const covers: Record<string, ChatResult> = { invite: letter("c1"), photos: shots("c2"), schedule: plan("c3") }
const threads: Thread[] = rows.map(([id, title, snippet]) => ({ id, title, snippet, cover: covers[id]?.content, unread: id === "schedule" }))

export const demo: DemoChats = { threads, messages: store, answer }
