/** Accessible on/off switch (role="switch"). The knob springs across; colour fades green when on. */
import { motion } from 'motion/react'

export function Toggle({ on, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      className={`tog ${on ? 'on' : ''}`}
      onClick={onChange}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 700, damping: 32 }} />
    </button>
  )
}
