/** Banner at the top of each console page: photo background, title, one-line description and actions. */

import { motion } from 'motion/react'
import { EASE_OUT } from '../motion/presets'

export function PageHeader({ title, text, actions, image }) {
  return (
    <div className="page-head">
      {image && <img src={image} alt="" />}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        <h2>{title}</h2>
        <p>{text}</p>
      </motion.div>
      {actions && (
        <motion.div
          className="actions-row"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          {actions}
        </motion.div>
      )}
    </div>
  )
}
