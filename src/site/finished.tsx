import { ArrowRight } from "lucide-react"
import { Button } from "@/components/button/button"
import { demos } from "./demos"
import { ask, useCopyPrompt } from "./prompts"

const files = import.meta.glob<string>("./photos/screen-*.webp", { eager: true, import: "default" })
const lines: Record<(typeof demos)[number]["file"], { note: string; job: string }> = {
  projects: { note: "Search, filters, trash and undo", job: "build our projects page from @saucer/projects-screen. Keep the layout and use our own data." },
  customers: { note: "A table with details beside it", job: "build our customers page from @saucer/customers-screen. Keep the layout and use our own data." },
  chat: { note: "Past chats, and a page for each", job: "build an AI chat from @saucer/chat-screen. Keep the layout and connect it to our model." },
  settings: { note: "Plan, people and the next bill", job: "build our settings and billing page from @saucer/settings-screen. Keep the layout and connect it to our own plans and accounts." },
  dashboard: { note: "Numbers, charts and who comes first", job: "build our dashboard from @saucer/dashboard-screen. Keep the layout and connect it to our own numbers." },
  "sign-in": { note: "New accounts, codes and forgotten passwords", job: "build our sign-in page from @saucer/sign-in-screen. Keep the layout, use our own picture and connect it to our own accounts." },
  images: { note: "Settings, prompt and a wall of results", job: "build an image maker from @saucer/image-screen. Keep the layout and connect it to our model." },
}

/** Whole pages to start from. The sheet opens the live demo, the tray hands the job to your AI. Take the pictures again with `pnpm covers`. */
export function Finished({ heading }: { heading: string }) {
  const copy = useCopyPrompt()
  return (
    <div data-part="finished">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 pb-12 text-center">
        <h2 className={heading}>Or start from a whole page</h2>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">Seven pages that already work, with loading, empty and error states. Open one, then ask your AI for your own.</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {/* With an odd number the last card takes the whole row. */}
        {demos.map((d) => (
          <li key={d.path} data-finished className="group/card relative flex md:last:odd:col-span-2 min-w-0 flex-col rounded-bar border bg-muted p-1.5 text-card-foreground shadow-2">
            <div data-page className="aspect-8/5 min-h-0 md:group-last/card:group-odd/card:aspect-12/5 overflow-clip rounded-tray bg-card shadow-1 transition duration-380 ease-pop group-has-[a:hover]/card:-translate-y-2 group-has-[a:hover]/card:shadow-2 group-has-[a:active]/card:translate-y-0 group-has-[a:active]/card:duration-150 motion-reduce:transform-none motion-reduce:transition-none">
              {(["day", "night"] as const).map((time) => <img key={time} src={files[`./photos/screen-${d.file}-${time}.webp`]} alt="" width={1440} height={900} loading="lazy" decoding="async" className={`${time} size-full object-cover object-top-left!`} />)}
            </div>
            <div className="flex items-center gap-3 py-2 pr-1.5 pl-3 sm:pl-4">
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">
                  {/* The link covers the picture too, so the whole sheet can be pressed. */}
                  <a href={d.path} className="inline-flex items-center gap-1.5 rounded-lg outline-none after:absolute after:inset-0 after:rounded-bar focus-visible:after:ring-2 focus-visible:after:ring-ring">
                    {d.name}<ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform duration-300 ease-spring group-has-[a:hover]/card:translate-x-1 motion-reduce:transition-none" />
                  </a>
                </h3>
                <p className="text-sm text-pretty text-muted-foreground">{lines[d.file].note}</p>
              </div>
              <Button aria-label={`Copy prompt for the ${d.name}`} className="relative z-10 shrink-0" onClick={() => copy(ask(lines[d.file].job))}>Copy prompt</Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
