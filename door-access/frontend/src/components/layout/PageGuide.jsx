/** "Page guide" popover: lists what the current page can do (from config/pageFeatures.ts). */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Info } from 'lucide-react'
import { PAGE_FEATURES } from '@/utils/pageFeatures'
import { IconButton } from '@/components/ui/Button'

export function PageGuide({ page }) {
  // Open for one page only: moving to another page closes it without an effect.
  const [openFor, setOpenFor] = useState(null)
  const open = openFor === page
  const setOpen = v => setOpenFor(typeof v === 'function' ? (v(open) ? page : null) : v ? page : null)
  const box = useRef(null)
  const info = PAGE_FEATURES[page]

  useEffect(() => {
    if (!open) return
    const close = e => {
      if (!box.current?.contains(e.target)) setOpenFor(null)
    }
    const esc = e => e.key === 'Escape' && setOpenFor(null)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  if (!info) return null
  return (
    <div className="guide" ref={box}>
      <IconButton aria-label="Page guide: what this page can do" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <Info size={19} />
      </IconButton>
      <AnimatePresence>
        {open && (
          <motion.div
            className="guide-pop"
            role="dialog"
            aria-label={`${info.title} features`}
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            <b>{info.title}: what you can do here</b>
            <p className="muted">{info.summary}</p>
            <motion.ul initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }}>
              {info.features.map(f => (
                <motion.li key={f} variants={{ h: { opacity: 0, x: -8 }, s: { opacity: 1, x: 0 } }}>
                  <Check size={15} aria-hidden />
                  {f}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
