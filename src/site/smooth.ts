import Lenis from "lenis"
import "lenis/dist/lenis.css"

let lenis: Lenis | undefined
/** While a dialog or menu locks the page, the page has to stay still. */
const locked = () => [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowY))

/**
 * Smooth scrolling for every Saucer page. Only for the wheel and trackpad: touch and keyboard keep native scrolling.
 * Off for people who turn motion off. The home page has anchor links and GSAP timing. `tick` hooks into an existing loop (GSAP on the home page), otherwise it runs its own.
 */
export function smoothScroll(tick?: (lenis: Lenis) => () => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  let untie: (() => void) | undefined
  const stop = () => { untie?.(); lenis?.destroy(); untie = lenis = undefined }
  const update = () => {
    stop()
    if (calm.matches) return
    lenis = new Lenis({ autoRaf: !tick, anchors: !!tick, lerp: 0.12, allowNestedScroll: true, virtualScroll: () => !locked() })
    untie = tick?.(lenis)
  }
  update()
  calm.addEventListener("change", update)
}

/** Jump to the top at once, even while the page is still gliding. */
export function toTop() {
  lenis?.scrollTo(0, { immediate: true, force: true })
  scrollTo({ top: 0, behavior: "instant" })
}

/** Glide to a spot on the page. You asked for it, so it arrives in about a second, near or far. */
export function glideTo(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 0.9 })
  else scrollTo({ top: y, behavior: "smooth" })
}
