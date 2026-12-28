import type { Look, Run } from "@/blocks/image-screen/image"
import type { DemoImages } from "@/blocks/image-screen/use-demo-images"
import blossom from "@/site/photos/blossom.webp"
import bottles from "@/site/photos/bottles.webp"
import clayDay from "@/site/photos/clay-day.webp"
import clayNight from "@/site/photos/clay-night.webp"
import cups from "@/site/photos/cups.webp"
import duskDay from "@/site/photos/dusk-day.webp"
import duskNight from "@/site/photos/dusk-night.webp"
import fair from "@/site/photos/fair.webp"
import meadowDay from "@/site/photos/meadow-day.webp"
import meadowNight from "@/site/photos/meadow-night.webp"
import room from "@/site/photos/room.webp"
import seaDay from "@/site/photos/sea-day.webp"
import seaNight from "@/site/photos/sea-night.webp"

const land = [seaDay, duskDay, meadowNight, clayDay]
const run = (id: string, prompt: string, ratio: Look["ratio"], srcs: string[]): Run => ({ id, prompt, look: { ratio, count: srcs.length, closeness: 60 }, modelId: "quick", pictures: srcs.map((src, i) => ({ id: `${id}-${i}`, state: "done", src })) })

export const demo: DemoImages = {
  paint: (prompt) => {
    if (/celebrity/i.test(prompt)) return null
    if (/cup|pottery|bottle|table/i.test(prompt)) return [cups, bottles, room, blossom]
    if (/night|dark/i.test(prompt)) return [seaNight, duskNight, meadowNight, clayNight]
    return land
  },
  runs: [
    run("sea", "The sea seen from a cliff, clear sky, early sun", "4:3", [seaDay, seaNight, meadowDay, duskDay]),
    run("pottery", "Product shot from above, hard sunlight, blue painted wood", "1:1", [cups, bottles]),
    run("dunes", "Sand dunes at sunset, no people, one warm orange running from the horizon right up to the lens, every grain of sand sharp", "16:9", [clayDay, clayNight]),
    run("cherry", "Cherry branches in full bloom, seen from below", "3:4", [blossom, fair, duskNight, meadowNight]),
    run("lounge", "A living room with a moss green chair, white curtains", "4:3", [room]),
  ],
}
