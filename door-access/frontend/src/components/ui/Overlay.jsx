/**
 * Drawer (slides in from the right) and Dialog (scales up in the centre).
 * Both: trap keyboard focus inside, close on Escape or backdrop click, return focus to
 * the button that opened them, and stop the page behind from scrolling.
 */
import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { Button } from './Button'

function usePanelBehaviour(onClose) {
  const ref = useRef(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    const opener = document.activeElement
    const first = ref.current?.querySelector('input, select, textarea, [data-autofocus]')
    ;(first ?? ref.current)?.focus()
    const onKey = ev => {
      if (ev.key === 'Escape') {
        ev.stopPropagation()
        close.current()
      }
      if (ev.key !== 'Tab' || !ref.current) return
      const items = [...ref.current.querySelectorAll('button, input, select, textarea, a[href]')].filter(
        x => !x.hasAttribute('disabled'),
      )
      if (!items.length) return
      if (ev.shiftKey && document.activeElement === items[0]) {
        ev.preventDefault()
        items[items.length - 1].focus()
      } else if (!ev.shiftKey && document.activeElement === items[items.length - 1]) {
        ev.preventDefault()
        items[0].focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      opener?.focus?.()
    }
  }, [])
  return ref
}

function Shell({ title, onClose, children, footer, kind }) {
  const ref = usePanelBehaviour(onClose)
  const drawer = kind === 'drawer'
  return (
    <motion.div
      className={`scrim ${drawer ? '' : 'center'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`panel ${kind}`}
        initial={drawer ? { x: '100%' } : { opacity: 0, y: 24, scale: 0.95 }}
        animate={drawer ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
        exit={drawer ? { x: '100%' } : { opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
      >
        <header>
          <h2>{title}</h2>
          <button type="button" className="iconbtn x" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </motion.div>
    </motion.div>
  )
}

export const Drawer = p => <Shell {...p} kind="drawer" />
export const Dialog = p => <Shell {...p} kind="dialog" />

/** Yes/no question before a risky action. */
export function ConfirmDialog({ title, text, action, danger, loading, onConfirm, onCancel }) {
  return (
    <Dialog
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} data-autofocus>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {action}
          </Button>
        </>
      }
    >
      <p className="muted">{text}</p>
    </Dialog>
  )
}
