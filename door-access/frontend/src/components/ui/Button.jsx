/**
 * Button with professional click feedback:
 *  - press: scales down slightly (spring), hover: lifts by 1px
 *  - ripple: a soft circle spreads from the exact point you clicked
 *  - loading: shows a spinner, blocks double submits
 */
import { forwardRef, useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle } from 'lucide-react'

const CLASS = {
  primary: 'pri',
  outline: 'out',
  plain: 'plain',
  ghost: 'ghost',
  white: 'white',
  danger: 'danger',
  success: 'okb',
}

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading,
    icon,
    children,
    className = '',
    onClick,
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  const [ripples, setRipples] = useState([])

  const handleClick = e => {
    const r = e.currentTarget.getBoundingClientRect()
    const s = Math.max(r.width, r.height) * 2
    const id = Date.now() + Math.random()
    setRipples(list => [...list, { id, x: e.clientX - r.left - s / 2, y: e.clientY - r.top - s / 2, s }])
    setTimeout(() => setRipples(list => list.filter(x => x.id !== id)), 600)
    onClick?.(e)
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      className={`btn ${CLASS[variant]} ${size === 'sm' ? 'sm' : ''} ${className}`}
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {ripples.map(r => (
        <span key={r.id} className="ripple" style={{ left: r.x, top: r.y, width: r.s, height: r.s }} />
      ))}
      {loading ? <LoaderCircle size={size === 'sm' ? 16 : 18} className="spin" /> : icon}
      {children}
    </motion.button>
  )
})

/** Square icon-only button. Always give it an aria-label. */
export const IconButton = forwardRef(function IconButton({ className = '', children, ...rest }, ref) {
  return (
    <motion.button
      ref={ref}
      type="button"
      className={`iconbtn ${className}`}
      whileTap={{ scale: 0.9 }}
      whileHover={{ y: -1 }}
      title={rest['aria-label']}
      {...rest}
    >
      {children}
    </motion.button>
  )
})
