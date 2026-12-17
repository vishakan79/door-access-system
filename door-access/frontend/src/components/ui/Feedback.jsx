/** Loading, empty and error states, so no screen is ever blank or stuck. */

import { motion } from 'motion/react'
import { RotateCcw, TriangleAlert } from 'lucide-react'
import { Button } from './Button'

/** Grey block with a moving shine, shown where content is loading. */
export function Skeleton({ w = '100%', h = 16, r = 6, className = '' }) {
  return <span className={`skel ${className}`} style={{ width: w, height: h, borderRadius: r }} aria-hidden />
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return (
    <div className="skel-rows" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skel-row">
          {Array.from({ length: cols }, (_, j) => (
            <Skeleton key={j} w={j === 1 ? '70%' : '55%'} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }) {
  return (
    <motion.div
      className="empty"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <motion.span
        className="tile"
        initial={{ rotate: -12, scale: 0.6 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 14 }}
      >
        {icon}
      </motion.span>
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </motion.div>
  )
}

export function ErrorState({ error, onRetry }) {
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <EmptyState
      icon={<TriangleAlert size={26} />}
      title="This could not be loaded"
      text={message}
      action={
        onRetry && (
          <Button variant="outline" size="sm" icon={<RotateCcw size={16} />} onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  )
}
