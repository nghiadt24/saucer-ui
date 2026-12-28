/** Colour maths for the Theming page. Pure computation with no browser access, so a test can run it over hundreds of colours. */
export type Vars = Record<string, string>
export type Base = { light: Vars; dark: Vars }
export type Choice = { brand: string; marks: boolean; grey: keyof typeof greys; corner: keyof typeof corners }
type Lch = [l: number, c: number, h: number]

export const INK = "#222222"
export const start: Choice = { brand: INK, marks: false, grey: "neutral", corner: "soft" }
export const greys = { neutral: null, warm: [0.008, 70], cool: [0.01, 255] } as const
/** Two numbers: buttons and fields, then the sheet. Trays and large frames add to these. */
export const corners = { sharp: ["6px", "10px"], soft: ["12px", "20px"], round: ["16px", "28px"] } as const
const GREY = ["background", "foreground", "card", "card-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "border", "input"]

/** Read the base palette from tokens.css, so the page keeps no copy of it. */
export function readBase(css: string): Base {
  const block = (selector: string) => Object.fromEntries([...(css.match(new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "").matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
  return { light: block(":root"), dark: block("\\.dark") }
}

/** Accepts a pasted colour code: with or without #, six or three digits. Returns undefined when invalid. */
export function toHex(text: string) {
  const digits = text.trim().replace(/^#/, "").toLowerCase()
  if (/^[\da-f]{6}$/.test(digits)) return `#${digits}`
  if (/^[\da-f]{3}$/.test(digits)) return `#${digits.replace(/./g, "$&$&")}`
}

const linear = ([L, C, H]: Lch) => {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
function fromHex(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]
}
/** Lower the chroma until the screen can show it, then round exactly as the text will be printed. */
function fit([L, C, H]: Lch): Lch {
  const l = Math.round(L * 1000) / 1000, h = Math.round(H)
  let c = Math.round(C * 1000) / 1000
  while (c > 0 && linear([l, c, h]).some((v) => v < -0.0005 || v > 1.0005)) c = Math.max(0, Math.round((c - 0.002) * 1000) / 1000)
  return [l, c, c ? h : 0]
}
const parse = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number) as Lch
const print = (c: Lch) => `oklch(${c.join(" ")})`
const light = (c: Lch) => { const [r, g, b] = linear(c).map((v) => Math.min(1, Math.max(0, v))); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (x: Lch, y: Lch) => { const [a, b] = [light(x), light(y)]; return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }

/** The lightness closest to the original colour that still meets the condition. */
function near<T>([L, C, H]: Lch, from: number, test: (color: Lch) => T | null): [Lch, T] {
  for (let step = 0; step <= 200; step++)
    for (const l of step ? [from - step / 200, from + step / 200] : [from]) {
      if (l < 0 || l > 1) continue
      const color = fit([l, C, H])
      const found = test(color)
      if (found) return [color, found]
    }
  return [[L, C, H], test([L, C, H]) as T]
}
const PAPER: Lch = [0.985, 0, 0], DARK: Lch = [0.205, 0, 0]
const textOn = (...fills: Lch[]) => [PAPER, DARK].find((text) => fills.every((f) => ratio(text, f) >= 4.55)) ?? null

function side(base: Vars, choice: Choice, dark: boolean) {
  const out: Vars = {}
  const tint = greys[choice.grey]
  if (tint) for (const name of GREY) out[name] = print(fit([parse(base[name])[0], tint[0], tint[1]]))
  const on = (names: string[]) => names.map((n) => parse(out[n] ?? base[n]))
  let moved = false
  const brand = fromHex(choice.brand)
  // A near grey colour has to flip to light in dark mode, like the kit's own primary button.
  const from = dark && brand[1] < 0.03 ? Math.min(0.95, Math.max(0.55, 1.19 - brand[0])) : brand[0]
  const stands = (color: Lch, min: number, names: string[]) => on(names).every((s) => ratio(color, s) >= min + 0.05)

  if (choice.brand.toLowerCase() !== INK) {
    const [fill, rest] = near(brand, from, (color) => {
      if (!stands(color, 3, ["card"])) return null
      for (const by of dark ? [-0.07, 0.07] : [0.07, -0.07]) {
        const hover = fit([color[0] + by, brand[1], brand[2]])
        const text = hover[0] > 0 && hover[0] < 1 && textOn(color, hover)
        if (text) return { hover, text }
      }
      return null
    })
    moved = Math.abs(fill[0] - from) > 0.02
    Object.assign(out, { primary: print(fill), "primary-foreground": print(rest.text), "primary-hover": print(rest.hover) })
  }
  if (choice.marks) {
    const three = ["background", "card", "muted"]
    const [signal, text] = near(brand, from, (c) => (stands(c, 3, three) ? textOn(c) : null))
    const [ink] = near(brand, from, (c) => stands(c, 4.5, [...three, "accent"]))
    const [ring] = near(brand, from, (c) => stands(c, 3, three))
    Object.assign(out, { signal: print(signal), "signal-foreground": print(text), "signal-ink": print(ink), ring: print(ring) })
  }
  return { out, moved }
}

export function makeTheme(base: Base, choice: Choice) {
  const day = side(base.light, choice, false), night = side(base.dark, choice, true)
  const [control, field] = corners[choice.corner]
  if (choice.corner !== "soft") Object.assign(day.out, { "corner-control": control, "corner-field": field })
  return { light: day.out, dark: night.out, moved: day.moved }
}

export function toCss({ light, dark }: Base, day = ":root", night = ".dark") {
  const block = (selector: string, vars: Vars) => Object.keys(vars).length ? `${selector} {\n${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}` : ""
  return [block(day, light), block(night, dark)].filter(Boolean).join("\n\n")
}

/** Scenery that suits the chosen colour. */
export function landOf(hex: string) {
  const [, c, h] = fromHex(hex)
  if (c < 0.03) return "sea"
  return h > 15 && h < 95 ? "clay" : h >= 95 && h < 190 ? "meadow" : h >= 190 && h < 285 ? "sea" : "dusk"
}
