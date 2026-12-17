/**
 * Inertia ("buttery") scrolling for the public pages, powered by Lenis.
 * Off when the user prefers reduced motion. Anchor buttons call scrollToId() so they glide too.
 */
import { useEffect } from 'react'
import Lenis from 'lenis'

let lenis = null

export function SmoothScroll({ children }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    lenis = new Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true })
    let frame = 0
    const raf = time => {
      lenis?.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frame)
      lenis?.destroy()
      lenis = null
    }
  }, [])
  return <>{children}</>
}

/** Scrolls smoothly to an element id, leaving room for the sticky header. */
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -80 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
