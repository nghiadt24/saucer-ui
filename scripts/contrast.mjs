// Colour pairs that need enough contrast. Used for the built-in palette and for colours mixed on the Theming page.
export function luminance(value) {
  const m = value?.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/)
  if (!m) return null
  const [L, C, H] = m.slice(1).map(Number)
  const a = C * Math.cos((H * Math.PI) / 180)
  const b = C * Math.sin((H * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const n = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clamp = (x) => Math.min(1, Math.max(0, x))
  return (
    0.2126 * clamp(4.0767416621 * l - 3.3077115913 * n + 0.2309699292 * s) +
    0.7152 * clamp(-1.2684380046 * l + 2.6097574011 * n - 0.3413193965 * s) +
    0.0722 * clamp(-0.0041960863 * l - 0.7034186147 * n + 1.707614701 * s)
  )
}
export const PAIRS = [
  ...["background", "card", "muted"].flatMap((bg) => [["foreground", bg, 4.5], ["muted-foreground", bg, 4.5], ["destructive", bg, 4.5], ["ring", bg, 3], ["input", bg, 3]]),
  ["accent-foreground", "accent", 4.5],
  ["primary-foreground", "primary", 4.5],
  ...["background", "card", "muted", "accent"].flatMap((bg) => [["signal-ink", bg, 4.5], ["foreground", bg, 4.5]]),
  ...["background", "card", "muted"].map((bg) => ["signal", bg, 3]),
  ["signal-foreground", "signal", 4.5],
  ["muted-foreground", "accent", 4.5],
  ["success", "card", 4.5],
  ["success", "success-soft", 4.5],
  ["destructive", "destructive-soft", 4.5],
  ["primary-foreground", "primary-hover", 4.5],
  ["primary", "card", 3],
  ["destructive-foreground", "destructive", 4.5],
  ["destructive-foreground", "destructive-hover", 4.5],
]
