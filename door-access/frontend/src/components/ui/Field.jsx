/** Form inputs with a label, optional icon, and an error message that slides in under the field. */
import { forwardRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, Search, X } from 'lucide-react'

function FieldShell({ label, error, hint, icon, action, id, children }) {
  return (
    <div className={`field ${error ? 'bad' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <motion.span
        className="inp"
        animate={error ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
      >
        {icon}
        {children}
        {action}
      </motion.span>
      <AnimatePresence initial={false}>
        {error && (
          <motion.span
            key="e"
            className="err"
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
          >
            <CircleAlert size={14} aria-hidden /> {error}
          </motion.span>
        )}
      </AnimatePresence>
      {!error && hint && <span className="hint">{hint}</span>}
    </div>
  )
}

export const TextField = forwardRef(function TextField({ label, error, hint, icon, action, id, ...rest }, ref) {
  return (
    <FieldShell {...{ label, error, hint, icon, action, id }}>
      <input ref={ref} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
    </FieldShell>
  )
})

export const SelectField = forwardRef(function SelectField({ label, error, hint, icon, id, children, ...rest }, ref) {
  return (
    <FieldShell {...{ label, error, hint, icon, id }}>
      <select ref={ref} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...rest}>
        {children}
      </select>
    </FieldShell>
  )
})

/** Search box with a clear button. */
export function SearchInput({ value, onChange, placeholder, label }) {
  return (
    <span className="inp search">
      <Search size={18} aria-hidden />
      <input aria-label={label} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
      <AnimatePresence>
        {value && (
          <motion.button
            type="button"
            className="act icon"
            aria-label="Clear search"
            onClick={() => onChange('')}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
          >
            <X size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </span>
  )
}

/** Compact dropdown used in filter bars. */
export function FilterSelect({ icon, label, value, onChange, children }) {
  return (
    <span className="inp sel">
      {icon}
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
        {children}
      </select>
    </span>
  )
}
