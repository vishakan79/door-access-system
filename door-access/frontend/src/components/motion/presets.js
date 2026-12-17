/**
 * Shared animation timings, so motion feels the same on every screen.
 * Durations are short (150 to 600 ms) and use an ease-out curve: fast start, soft landing.
 */

export const EASE_OUT = [0.16, 1, 0.3, 1]
export const EASE_SOFT = [0.2, 0.8, 0.2, 1]

export const spring = { type: 'spring', stiffness: 420, damping: 34 }
export const softSpring = { type: 'spring', stiffness: 260, damping: 30 }

/** Parent that reveals its children one after another. */
export const stagger = (gap = 0.07, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

/** Child that rises and fades in. */
export const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
}

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4 } },
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: EASE_OUT } },
}
