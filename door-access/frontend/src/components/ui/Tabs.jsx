/**
 * Tabs with two animations:
 *  - the underline slides to the selected tab (shared layout animation)
 *  - <TabPanel> slides the content in from the side you moved towards
 * Keyboard: arrow keys move between tabs (WAI-ARIA tabs pattern).
 */
import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export function Tabs({ items, value, onChange, label }) {
  const group = useId()
  const refs = useRef([])
  const onKey = (e, i) => {
    const next =
      e.key === 'ArrowRight'
        ? (i + 1) % items.length
        : e.key === 'ArrowLeft'
          ? (i - 1 + items.length) % items.length
          : -1
    if (next < 0) return
    e.preventDefault()
    onChange(items[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((t, i) => (
        <button
          key={t.id}
          ref={el => {
            refs.current[i] = el
          }}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          tabIndex={value === t.id ? 0 : -1}
          className={value === t.id ? 'on' : ''}
          onClick={() => onChange(t.id)}
          onKeyDown={e => onKey(e, i)}
        >
          {t.label}
          {t.count !== undefined && (
            <motion.em key={t.count} initial={{ scale: 0.7 }} animate={{ scale: 1 }}>
              {t.count}
            </motion.em>
          )}
          {value === t.id && (
            <motion.span
              layoutId={`tab-ul-${group}`}
              className="ul"
              transition={{ type: 'spring', stiffness: 500, damping: 38 }}
            />
          )}
        </button>
      ))}
    </div>
  )
}

/** Content of the selected tab. `index` is the selected tab's position, used for the slide direction. */
export function TabPanel({ id, index, children }) {
  // Remember the previous tab to know which way to slide (React's "derived state from props" pattern).
  const [prev, setPrev] = useState(index)
  const [dir, setDir] = useState(1)
  if (index !== prev) {
    setDir(index > prev ? 1 : -1)
    setPrev(index)
  }
  return (
    <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={id}
        role="tabpanel"
        custom={dir}
        variants={{
          enter: d => ({ opacity: 0, x: 28 * d }),
          center: { opacity: 1, x: 0 },
          exit: d => ({ opacity: 0, x: -28 * d }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
