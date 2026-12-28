import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type Land = "meadow" | "dusk" | "clay" | "sea"

const files = import.meta.glob<string>("./photos/*-{day,night}*.webp", { eager: true, import: "default" })
const at = (name: string) => files[`./photos/${name}.webp`]

/** A photo that is already loaded when it arrives gets marked at once, because no load event will follow. */
const ready = (img: HTMLImageElement | null) => { if (img?.complete && img.naturalWidth) img.dataset.ready = "" }

/** Scenery backdrop, generated with AI. The same place by day in light and by night in dark. The other version is not downloaded.
 * With `before`, the old scene stays underneath until the new one has loaded and faded in, so nothing flashes. */
export function Scenery({ land = "meadow", before, first, grow, className, children }: { land?: Land; before?: Land; first?: boolean; grow?: "middle" | "last"; className?: string; children?: ReactNode }) {
  return (
    <div data-land={land} data-grow={grow} className={cn("relative isolate overflow-clip rounded-bar", className)}>
      <div data-photo className="photo absolute inset-x-0 -z-10">
      {(before && before !== land ? [before, land] : [land]).flatMap((place) => (["day", "night"] as const).map((time) => (
        <img
          key={`${place}-${time}`} alt="" ref={ready} onLoad={(e) => ready(e.currentTarget)} loading="lazy" decoding="async" fetchPriority={first ? "high" : "auto"} sizes="(min-width: 1024px) 100vw, 1200px"
          srcSet={`${at(`${place}-${time}-small`)} 1200w, ${at(`${place}-${time}`)} ${time === "day" ? 2752 : 2048}w`} src={at(`${place}-${time}`)}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-600 motion-reduce:transition-none", !first && "starting:opacity-0", before && place === land && "opacity-0 data-ready:opacity-100 starting:data-ready:opacity-0", time)}
        />
      )))}
      </div>
      {children}
    </div>
  )
}

/** Thumbnail of a place, for picking. Also day and night by theme, and only the visible photo is downloaded. */
export function Thumb({ land, className }: { land: Land; className?: string }) {
  return (["day", "night"] as const).map((time) => <img key={time} src={at(`${land}-${time}-small`)} alt="" loading="lazy" decoding="async" className={cn("object-cover", className, time)} />)
}
