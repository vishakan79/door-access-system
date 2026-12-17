/**
 * Scroll animations.
 * - <Reveal>: fades and slides its content in the first time it scrolls into view.
 * - <RevealGroup> + <RevealItem>: the same for a list, one item after another.
 * - <Parallax>: moves its content slower than the page while scrolling (depth effect).
 */
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { EASE_OUT, rise, stagger } from './presets'

const offset = d => (d === 'up' ? { y: 28 } : d === 'left' ? { x: -36 } : d === 'right' ? { x: 36 } : {})

export function Reveal({ children, dir = 'up', delay = 0, className, ...rest }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset(dir) }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function RevealGroup({ children, className, gap = 0.08, as = 'div' }) {
  const Tag = as === 'ul' ? motion.ul : motion.div
  return (
    <Tag
      className={className}
      variants={stagger(gap)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
    >
      {children}
    </Tag>
  )
}

export function RevealItem({ children, className, ...rest }) {
  return (
    <motion.div className={className} variants={rise} {...rest}>
      {children}
    </motion.div>
  )
}

/** `speed` 0.15 means the content moves 15% of the scroll distance in the opposite direction. */
export function Parallax({ children, speed = 0.15, className }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}%`, `${speed * 100}%`])
  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden' }}>
      <motion.div style={{ y, height: '100%', scale: 1 + speed * 2 }}>{children}</motion.div>
    </div>
  )
}
