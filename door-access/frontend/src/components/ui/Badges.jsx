/** Status chips. The icon and colour change with a small pop when the value changes. */
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, CircleX, Lock, LockOpen } from 'lucide-react'
import { statusLabel } from '@/utils/format'

export function StatusBadge({ value }) {
  const ok = value === 'ALLOWED'
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        className={`badge ${ok ? 'ok' : 'no'}`}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 26 }}
      >
        {ok ? <LockOpen size={13} aria-hidden /> : <Lock size={13} aria-hidden />} {statusLabel(value)}
      </motion.span>
    </AnimatePresence>
  )
}

export function ResultBadge({ value }) {
  const ok = value === 'GRANTED'
  return (
    <span className={`res ${ok ? 'ok' : 'no'}`}>
      {ok ? <CircleCheck size={15} aria-hidden /> : <CircleX size={15} aria-hidden />}
      {ok ? 'Granted' : 'Denied'}
    </span>
  )
}
