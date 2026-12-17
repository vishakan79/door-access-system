/** Animates a number from its previous value to the new one; starts when it scrolls into view. */
import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { EASE_OUT } from './presets'

export function CountUp({ value, duration = 1.2 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const from = useRef(0)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) return // shown directly below, no animation
    const c = animate(from.current, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: v => {
        from.current = v
        setShown(Math.round(v))
      },
    })
    return () => c.stop()
  }, [value, inView, reduce, duration])

  return (
    <span ref={ref} className="num-anim">
      {reduce ? value : shown}
    </span>
  )
}
