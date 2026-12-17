/**
 * Public header. Sticks to the top; once the page scrolls it gets shorter and gains a shadow.
 * A thin bar under it fills from left to right as you read down the page.
 */
import { useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { LogIn, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { scrollToId } from '@/components/motion/SmoothScroll'

const LINKS = [
  ['features', 'Features'],
  ['how', 'How it works'],
  ['teams', 'For teams'],
  ['contact', 'Contact'],
]

export function Navbar({ onEnter, signedIn }) {
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', y => setScrolled(y > 24))

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <Logo />
      <nav aria-label="Sections">
        {LINKS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => scrollToId(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="r">
        <Button
          variant="outline"
          size="sm"
          className="hide-sm"
          icon={<PlayCircle size={16} />}
          onClick={() => scrollToId('how')}
        >
          How it works
        </Button>
        <Button size="sm" icon={<LogIn size={16} />} onClick={onEnter}>
          {signedIn ? 'Open console' : 'Admin sign in'}
        </Button>
      </div>
      <motion.span className="progress" style={{ scaleX: progress }} aria-hidden />
    </header>
  )
}
