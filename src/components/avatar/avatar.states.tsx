import { covers as c } from "@/preview/covers"
import type { AvatarProps } from "./avatar"

export const states: { name: string; props: AvatarProps }[] = [
  { name: "Initials", props: { name: "Ava Thompson", alone: true } },
  { name: "One word, medium", props: { name: "Saucer", size: "medium", alone: true } },
  { name: "With a photo, medium", props: { name: "Tea hills", src: c.hills, size: "medium", alone: true } },
  { name: "Broken photo keeps initials", props: { name: "Ben Carter", src: "data:image/png;base64,broken", size: "medium", alone: true } },
]
