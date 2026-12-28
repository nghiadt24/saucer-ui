import { useEffect, useState } from "react"
import { repo } from "./support"

const key = "saucer-stars", hour = 3_600_000
let asked: Promise<number | undefined> | undefined

/** Ask GitHub once per page and remember the answer for an hour, since it only answers 60 questions an hour per visitor. */
async function ask() {
  try {
    const { count, at } = JSON.parse(localStorage.getItem(key) ?? "{}")
    if (typeof count === "number" && Date.now() - at < hour) return count
    const answer = await fetch(repo.href.replace("github.com", "api.github.com/repos"))
    const { stargazers_count: now } = await answer.json()
    if (!answer.ok || typeof now !== "number") return undefined
    localStorage.setItem(key, JSON.stringify({ count: now, at: Date.now() }))
    return now
  } catch {
    return undefined
  }
}

const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })

/** How many stars the repository has, such as "1.2K". Empty until GitHub answers, when it does not, and while there are none. */
export function useStars() {
  const [stars, setStars] = useState<number>()
  useEffect(() => {
    let here = true
    void (asked ??= ask()).then((count) => { if (here) setStars(count) })
    return () => { here = false }
  }, [])
  return stars ? { text: short.format(stars), said: `${short.format(stars)} ${stars === 1 ? "star" : "stars"}` } : undefined
}
