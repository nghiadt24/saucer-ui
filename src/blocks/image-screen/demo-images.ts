import { ratios, wideness, type Look, type Run } from "./image"
import type { DemoImages } from "./use-demo-images"

/** Landscape art drawn in SVG, so the screen works right away with no image files. Real images are the model's job. */
const moods = [
  ["skyblue", "lemonchiffon", "white", "cadetblue", "steelblue", "darkslategray"],
  ["midnightblue", "mediumpurple", "ivory", "slateblue", "darkslateblue", "black"],
  ["lightsalmon", "papayawhip", "orangered", "burlywood", "sienna", "saddlebrown"],
  ["thistle", "mistyrose", "white", "rosybrown", "mediumpurple", "indigo"],
  ["palegoldenrod", "honeydew", "gold", "darkseagreen", "seagreen", "darkgreen"],
]

function draw(seed: number, look: Look) {
  const h = 600, w = Math.round(h * wideness(look.ratio))
  const [sky, low, sun, ...hills] = moods[seed % moods.length]
  const ridge = (i: number) => {
    const y = h * (0.52 + i * 0.15), a = h * (0.05 + ((seed * 7 + i * 5) % 5) * 0.012), s = (seed + i) % 2 ? 1 : -1
    return `<path fill="${hills[i]}" d="M0 ${y}C${w * 0.25} ${y - s * a * 2} ${w * 0.35} ${y + s * a} ${w * 0.55} ${y - s * a * 0.4}S${w * 0.85} ${y + s * a * 1.6} ${w} ${y - s * a * 0.6}V${h}H0Z"/>`
  }
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="${low}"/></linearGradient><path fill="url(#s)" d="M0 0H${w}V${h}H0Z"/><circle cx="${w * (0.25 + (seed % 3) * 0.24)}" cy="${h * (0.24 + (seed % 4) * 0.06)}" r="${h * 0.075}" fill="${sun}"/>${[0, 1, 2].map(ridge).join("")}</svg>`)}`
}

const seedOf = (prompt: string) => [...prompt].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 97
const paint = (prompt: string, look: Look) => [0, 1, 2, 3].map((i) => draw(seedOf(prompt) + i, look))
const run = (id: string, prompt: string, ratio: Look["ratio"], seeds: number[]): Run => {
  const look = { ratio, count: seeds.length, closeness: 60 }
  return { id, prompt, look, pictures: seeds.map((seed, i) => ({ id: `${id}-${i}`, state: "done", src: draw(seed, look) })) }
}

export const demoImages: DemoImages = {
  paint,
  runs: [
    run("hills", "Rolling hills at first light, soft mist, no people", ratios[1], [2, 3, 5, 4]),
    run("dusk", "The same hills after sunset, deep colors, flat paper-cut style", ratios[0], [1, 6, 8, 11]),
    run("wide", "A quiet valley seen from far away, one low sun, wide enough for a page header", ratios[3], [10, 7]),
    run("tall", "Layered mountains for a phone wallpaper", ratios[2], [4, 0, 1, 3]),
  ],
}
