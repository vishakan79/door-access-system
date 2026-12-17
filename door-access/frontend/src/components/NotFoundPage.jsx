/** Shown for any address that is not a page. */
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Home, MapPinOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  const nav = useNavigate()
  return (
    <div className="boot">
      <motion.span
        className="tile"
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
      >
        <MapPinOff size={28} />
      </motion.span>
      <h1>Page not found</h1>
      <p className="muted">This address does not match any page.</p>
      <Button icon={<Home size={18} />} onClick={() => nav('/')}>
        Go to the home page
      </Button>
    </div>
  )
}
