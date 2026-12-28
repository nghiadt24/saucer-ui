import { useState } from "react"
import { cn } from "@/lib/utils"

export type AvatarProps = {
  name: string
  src?: string
  /** small cao 32, medium cao 40. */
  size?: "small" | "medium"
  /** Stands alone, with no name next to it: screen readers read the name. */
  alone?: boolean
}

const letters = (name: string) => {
  const words = name.trim().split(/\s+/)
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((w) => [...w][0] ?? "").join("").toUpperCase()
}

/** The initial sits underneath and the image shows on top once loaded. If the image fails, the letter is still there. */
export function Avatar({ name, src, size = "small", alone }: AvatarProps) {
  const [ready, setReady] = useState<string>()
  return (
    <span
      role={alone ? "img" : undefined}
      aria-label={alone ? name : undefined}
      aria-hidden={!alone || undefined}
      className={cn("relative grid shrink-0 place-items-center overflow-clip bg-border font-semibold text-foreground select-none", size === "small" ? "size-8 rounded-lg text-xs" : "size-10 rounded-control text-sm")}
    >
      {letters(name)}
      {src && (
        <img
          src={src}
          alt=""
          ref={(node) => { if (node?.complete && node.naturalWidth) setReady(src) }}
          onLoad={() => setReady(src)}
          className={cn("absolute inset-0 size-full object-cover transition duration-300 ease-soft motion-reduce:transition-none", ready !== src && "scale-110 opacity-0")}
        />
      )}
    </span>
  )
}
