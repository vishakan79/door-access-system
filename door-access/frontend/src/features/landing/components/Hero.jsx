/**
 * First screen. The lobby photo slides slower than the page (parallax) and zooms out on load;
 * the headline reveals word by word; the text and buttons follow one after another.
 */
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ChevronDown, LogIn, PlayCircle, ShieldCheck } from 'lucide-react'
import lobby from '@/assets/lobby.jpg'
import { Button } from '@/components/ui/Button'
import { EASE_OUT } from '@/components/motion/presets'
import { scrollToId } from '@/components/motion/SmoothScroll'
import { FULL_NAME } from '@/utils/env'

const HEADLINE = 'Control every office door from one secure console'

export function Hero({ onEnter }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section className="hero" ref={ref}>
      <motion.img
        src={lobby}
        alt=""
        style={{ y: imgY }}
        initial={{ scale: 1.15 }}
        animate={{ scale: 1.05 }}
        transition={{ duration: 2.4, ease: EASE_OUT }}
      />
      <motion.div className="in" style={{ y: textY, opacity: fade }}>
        <motion.span
          className="kicker"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <ShieldCheck size={16} aria-hidden /> {FULL_NAME}
        </motion.span>
        <h1 aria-label={HEADLINE}>
          {HEADLINE.split(' ').map((w, i) => (
            <span className="word" key={i} aria-hidden>
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE_OUT }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.6, ease: EASE_OUT }}
        >
          Manage employee records, RFID cards and door permissions in one place. Allow or block access in a click, and
          review every entry attempt.
        </motion.p>
        <motion.div
          className="ctas"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6, ease: EASE_OUT }}
        >
          <Button icon={<LogIn size={18} />} onClick={onEnter}>
            Sign in to console
          </Button>
          <Button variant="ghost" icon={<PlayCircle size={18} />} onClick={() => scrollToId('how')}>
            See how it works
          </Button>
        </motion.div>
      </motion.div>
      <motion.button
        type="button"
        className="scroll-cue"
        aria-label="Scroll to features"
        onClick={() => scrollToId('features')}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown size={22} />
      </motion.button>
    </section>
  )
}
