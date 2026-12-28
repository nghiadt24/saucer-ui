import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import type Lenis from "lenis"
import type { RefObject } from "react"
import { glideTo } from "./smooth"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

/** Smooth scrolling runs on the same clock as GSAP, so pinned sections do not jitter. */
export function tickWithGsap(lenis: Lenis) {
  const raf = (seconds: number) => lenis.raf(seconds * 1000)
  lenis.on("scroll", ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(raf); gsap.ticker.lagSmoothing(500, 33) }
}

/** Text rises line by line. Afterwards the text is restored, so resizing does not break the lines. */
function rise(el: Element, vars: gsap.TweenVars) {
  SplitText.create(el, {
    type: "lines", mask: "lines", linesClass: "rise-line", autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, { yPercent: 115, duration: 1, ease: "expo.out", stagger: 0.09, ...vars, onComplete: () => self.revert() }),
  })
}

/** Questions become sheets that stack as you scroll. Returns the cleanup to run on resize or when motion is turned off. */
function deal(pin: boolean) {
  const box = document.querySelector<HTMLElement>("[data-ask]")!
  const sheets = gsap.utils.toArray<HTMLElement>("[data-ask-sheet]", box), buttons = gsap.utils.toArray<HTMLElement>("[data-ask-go]", box)
  const last = sheets.length - 1
  box.dataset.deck = pin ? "pin" : "stack"
  const clean = () => { delete box.dataset.deck; gsap.set(sheets, { clearProps: "transform,translate,rotate,scale,opacity" }) }
  if (!pin) {
    // Narrow screens: the browser holds the sheets with sticky, GSAP only pushes the lower ones back.
    sheets.slice(0, -1).forEach((sheet, i) => gsap.to(sheet, { scale: 1 - Math.min(last - i, 4) * 0.02, ease: "none", scrollTrigger: { trigger: sheets[i + 1], start: "top bottom", end: "top 20%", scrub: true } }))
    return clean
  }

  const mark = (now: number) => buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === now)))
  // Each sheet slides up in one beat, then rests for half a beat so you can read it.
  const beat = 1.5, at = (i: number) => (i - 1) * beat + 0.5
  const deck = gsap.timeline({ defaults: { duration: 1, ease: "power2.out" } })
  sheets.forEach((sheet, i) => {
    if (!i) return
    deck.fromTo(sheet, { y: () => innerHeight * 0.85, rotation: i % 2 ? 7 : -7 }, { y: 0, rotation: 0 }, at(i))
    // The three nearest sheets peek out at the top, older ones fade away.
    sheets.slice(0, i).forEach((under, j) => {
      const deep = i - j
      if (deep <= 3) deck.to(under, { y: -18 * deep, scale: 1 - 0.045 * deep, opacity: deep === 3 ? 0 : 1, ease: "power1.inOut" }, at(i))
    })
  })
  deck.to({}, { duration: 0.5 })
  const total = deck.duration()
  const trigger = ScrollTrigger.create({
    trigger: box, start: "center center", end: () => `+=${innerHeight * 0.42 * last}`, pin: true, scrub: 0.5, animation: deck, invalidateOnRefresh: true,
    onUpdate: (self) => mark(sheets.findLastIndex((_, i) => !i || self.progress * total >= at(i) + 0.4)),
  })
  mark(0)
  const go = buttons.map((_, i) => () => glideTo(trigger.start + (trigger.end - trigger.start) * (i ? (at(i) + 1.1) / total : 0)))
  buttons.forEach((b, i) => b.addEventListener("click", go[i]))
  return () => {
    buttons.forEach((b, i) => { b.removeEventListener("click", go[i]); b.removeAttribute("aria-current") })
    clean()
  }
}

/**
 * Home page motion, all in one place. Only this page uses GSAP, the components do not depend on it.
 * Created from top to bottom because a pinned section shifts the sections after it.
 * With motion turned off, the finished page shows straight away.
 */
export function useHomeMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    document.documentElement.classList.remove("arriving")
    const all = gsap.utils.toArray<HTMLElement>
    const mm = gsap.matchMedia()
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)", tall: "(min-height: 640px)" }, (context) => {
      const { motion, wide, tall } = context.conditions as { motion: boolean; wide: boolean; tall: boolean }
      if (!motion) return

      // On load: the backdrop settles back, text rises, two sheets pop in from the right and the four places to pick come last.
      gsap.from("[data-hero] [data-photo]", { scale: 1.18, duration: 2.2, ease: "expo.out" })
      rise(document.querySelector("[data-hero] h1")!, { delay: 0.1, duration: 1.2 })
      gsap.from("[data-hero] [data-intro] > :not(h1)", { y: 28, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.1, delay: 0.4 })
      gsap.from("[data-hero] [data-side]", { x: wide ? 160 : 0, y: wide ? 40 : 80, rotation: wide ? 5 : 0, autoAlpha: 0, duration: 1.1, ease: "back.out(1.3)", stagger: 0.13, delay: 0.35 })
      gsap.from("[data-hero] [role=radio]", { y: 40, autoAlpha: 0, duration: 0.7, ease: "back.out(1.6)", stagger: 0.07, delay: 0.8, clearProps: "all" })

      // Scrolling past the first screen: the work screen rises.
      gsap.from("[data-stage]", { y: wide ? 120 : 60, scale: 0.94, ease: "none", scrollTrigger: { trigger: "[data-stage]", start: "top bottom", end: "top 45%", scrub: 0.4 } })

      // The sheet lowers onto the tray as you scroll. Wide screens pin it so you see all of it.
      const drop = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: wide
          ? { trigger: "[data-lift]", start: "center center", end: "+=90%", pin: true, scrub: 0.6 }
          : { trigger: "[data-part=lift]", start: "top 85%", end: "center 55%", scrub: 0.6 },
      })
      drop.from("[data-tray]", { y: wide ? 90 : 50, scale: 0.9, duration: 1 }, 0)
        .from("[data-sheet]", { y: wide ? -230 : -130, rotation: -7, scale: 1.06, duration: 1 }, 0)
        .from("[data-actions] > *", { y: 46, autoAlpha: 0, stagger: 0.14, duration: 0.45, ease: "back.out(1.8)" }, 0.72)
        .to({}, { duration: 0.25 })

      // The backdrop drifts more slowly than the page.
      all("[data-photo]").forEach((photo) => {
        const box = photo.parentElement!
        const hero = !!box.closest("[data-hero]")
        gsap.fromTo(photo, { yPercent: hero ? 0 : -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: box, start: hero ? "top top" : "top bottom", end: "bottom top", scrub: true } })
      })

      // The scene grows until it reaches full size.
      all("[data-grow]").forEach((box) => {
        const last = box.dataset.grow === "last"
        gsap.fromTo(box, { clipPath: last ? "inset(18% 14% 0% 14% round 28px)" : "inset(9% 9% 9% 9% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: last ? "bottom bottom" : "center 60%", scrub: 0.4 } })
      })

      // The wall columns arrive from different heights and then line up.
      all("[data-column]").forEach((column, i) => {
        gsap.from(column, { y: [180, 340, 90, 260, 150][i], ease: "none", scrollTrigger: { trigger: "[data-part=wall]", start: "top bottom", end: "top 12%", scrub: 0.5 } })
      })

      // Each page slides up out of its tray, one after the other on a wide screen.
      all("[data-finished]").forEach((card, i) => {
        gsap.from(card, { y: wide && i % 2 ? 150 : 70, scale: 0.95, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 55%", scrub: 0.4 } })
      })

      const undeal = deal(wide && tall)

      all("h2, [data-end-title]").forEach((title) => rise(title, { scrollTrigger: { trigger: title, start: "top 88%", once: true } }))

      ScrollTrigger.sort()
      document.fonts.ready.then(() => ScrollTrigger.refresh())
      return undeal
    })
  }, { scope })
}
