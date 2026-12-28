import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"

const item = "transition-colors duration-200 motion-reduce:transition-none"

/**
 * Questions before installing. A plain list by default, readable without JavaScript or with motion off.
 * `motion.ts` sets `data-deck` to turn each question into a sheet of paper:
 * - `pin`, wide screens: the section is pinned and each new sheet slides up onto the stack as you scroll. The list on the left jumps between questions.
 * - `stack`, narrow screens: sheets stick to the top and pile up while the page scrolls as usual.
 */
export function Ask({ heading, list }: { heading: string; list: string[][] }) {
  return (
    <div data-ask className="group/ask grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.35fr] data-[deck=pin]:items-center">
      <div>
        <h2 className={heading}>Before you install</h2>
        <nav aria-label="Questions" className="-ml-3 hidden pt-8 group-data-[deck=pin]/ask:block">
          <ul>
            {list.map(([q]) => (
              <li key={q}><button type="button" data-ask-go className={cn(item, "w-full max-w-sm cursor-pointer rounded-control px-3 py-2 text-left text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-accent aria-[current=true]:text-foreground")}>{q}</button></li>
            ))}
          </ul>
        </nav>
      </div>
      <dl className="flex flex-col divide-y border-y group-data-deck/ask:divide-y-0 group-data-deck/ask:border-y-0 group-data-[deck=pin]/ask:relative group-data-[deck=pin]/ask:block group-data-[deck=pin]/ask:h-96 group-data-[deck=stack]/ask:gap-6">
        {list.map(([q, a], i) => (
          <div
            key={q} data-ask-sheet style={{ "--i": i } as CSSProperties}
            className={cn(
              "grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[1fr_1.6fr]",
              "group-data-deck/ask:flex group-data-deck/ask:origin-top group-data-deck/ask:flex-col group-data-deck/ask:justify-between group-data-deck/ask:gap-8 group-data-deck/ask:rounded-bar group-data-deck/ask:border group-data-deck/ask:bg-card group-data-deck/ask:p-6 group-data-deck/ask:text-card-foreground group-data-deck/ask:shadow-2 sm:group-data-deck/ask:p-10",
              "group-data-[deck=pin]/ask:absolute group-data-[deck=pin]/ask:inset-0",
              "group-data-[deck=stack]/ask:sticky group-data-[deck=stack]/ask:top-[calc(5rem+var(--i)*0.5rem)] group-data-[deck=stack]/ask:min-h-72",
            )}
          >
            <dt className="font-medium group-data-deck/ask:text-3xl group-data-deck/ask:font-semibold group-data-deck/ask:tracking-tight group-data-deck/ask:text-balance xl:group-data-deck/ask:text-4xl">{q}</dt>
            <dd className="text-pretty text-muted-foreground group-data-deck/ask:max-w-lg group-data-deck/ask:text-lg sm:group-data-deck/ask:text-xl">{a}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
