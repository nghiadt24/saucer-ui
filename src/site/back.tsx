import { Heart, Star, type LucideIcon } from "lucide-react"
import { press } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useStars } from "./stars"
import { repo, shown, sponsor } from "./support"

/** Two ways to back the project: a star, and a sponsorship once that page is open. */
export function Back({ heading }: { heading: string }) {
  const stars = useStars()
  const paid = shown(sponsor)
  return (
    <div className={cn("grid items-center gap-x-12 gap-y-10", paid ? "lg:grid-cols-[1fr_1.35fr]" : "lg:grid-cols-[1.35fr_1fr]")}>
      <div className="flex flex-col gap-6">
        <h2 className={heading}>Free, and it stays free</h2>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">Every component is open source under the MIT license, with nothing held back. If Saucer saved you some time, here is how to give a little back.</p>
      </div>
      <div className={cn("grid gap-4", paid && "sm:grid-cols-2")}>
        <Way icon={Star} name={stars ? `${stars.said} on GitHub` : "Give it a star"} says="A star helps other people find the set." href={repo.href} act="Star on GitHub" />
        {paid && <Way icon={Heart} name="Become a sponsor" says="It pays for the domain and hosting. From $3 a month, or once." href={sponsor.href} act="Sponsor" />}
      </div>
    </div>
  )
}

function Way({ icon: Icon, name, says, href, act }: { icon: LucideIcon; name: string; says: string; href: string; act: string }) {
  return (
    <div className="flex flex-col rounded-tray border bg-muted p-1 shadow-1">
      <div className="grow rounded-field bg-card p-5 text-card-foreground shadow-1">
        <Icon aria-hidden className="size-6" />
        <p className="pt-10 text-lg font-semibold">{name}</p>
        <p className="pt-1 text-pretty text-muted-foreground">{says}</p>
      </div>
      <div className="flex justify-end p-2">
        <a href={href} className={cn(press, "inline-flex h-10 items-center rounded-control border bg-card px-4 text-sm font-medium whitespace-nowrap text-card-foreground shadow-1 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted")}>{act}</a>
      </div>
    </div>
  )
}
