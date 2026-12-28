/** The public repository and the support link. While one does not exist, keep `live: false`: it shows locally as a preview and stays hidden online. */
export const repo = { href: "https://github.com/nghiadt24/saucer-ui", live: true }
export const sponsor = { href: "https://github.com/sponsors/nghiadt24", live: false }
export const shown = (place: { live: boolean }) => import.meta.env.DEV || place.live
