/** Dashboard widgets. Each animates its data in: counters count up, the ring draws, bars grow, rows slide in. */
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { CreditCard, Lock, LockOpen, Users } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { ResultBadge } from '@/components/ui/Badges'
import { CountUp } from '@/components/motion/CountUp'
import { EASE_OUT, rise, stagger } from '@/components/motion/presets'
import { fmtTime, plural } from '@/utils/format'

/** Four summary cards. Each opens the employee list with the matching filter. */
export function KpiCards({ d }) {
  const nav = useNavigate()
  const pct = d.totalEmployees ? Math.round((d.allowed / d.totalEmployees) * 100) : 0
  const cards = [
    {
      label: 'Total employees',
      v: d.totalEmployees,
      sub: `Across ${plural(d.departments.length, 'department')}`,
      Icon: Users,
      tone: '',
      to: '/app/employees',
    },
    {
      label: 'Access allowed',
      v: d.allowed,
      sub: `${pct}% of employees`,
      Icon: LockOpen,
      tone: 'ok',
      to: '/app/employees?status=ALLOWED',
    },
    {
      label: 'Access not allowed',
      v: d.notAllowed,
      sub: `${d.totalEmployees ? 100 - pct : 0}% of employees`,
      Icon: Lock,
      tone: 'no',
      to: '/app/employees?status=NOT_ALLOWED',
    },
    {
      label: 'Registered RFID cards',
      v: d.registeredCards,
      sub: 'One card per employee',
      Icon: CreditCard,
      tone: '',
      to: '/app/employees',
    },
  ]
  return (
    <motion.div className="kpis" variants={stagger(0.07)} initial="hidden" animate="show">
      {cards.map(k => (
        <motion.button
          key={k.label}
          type="button"
          className="card kpi"
          variants={rise}
          onClick={() => nav(k.to)}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          aria-label={`${k.label}: ${k.v}. Open the list.`}
        >
          <span className={`tile ${k.tone}`}>
            <k.Icon size={22} aria-hidden />
          </span>
          <span>
            <small>{k.label}</small>
            <span className={`v ${k.tone}`}>
              <CountUp value={k.v} />
            </span>
            <small>{k.sub}</small>
          </span>
        </motion.button>
      ))}
    </motion.div>
  )
}

export function AccessRing({ allowed, total }) {
  const C = 2 * Math.PI * 15.9
  return (
    <div className="donut">
      <svg
        width="150"
        height="150"
        viewBox="0 0 42 42"
        role="img"
        aria-label={`${allowed} allowed, ${total - allowed} not allowed`}
      >
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--no)" strokeWidth="5" />
        <motion.circle
          cx="21"
          cy="21"
          r="15.9"
          fill="none"
          stroke="var(--ok)"
          strokeWidth="5"
          transform="rotate(-90 21 21)"
          strokeLinecap="butt"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - allowed / Math.max(1, total)) }}
          transition={{ duration: 1.3, ease: EASE_OUT, delay: 0.2 }}
        />
        <text x="21" y="22.5" textAnchor="middle" fontSize="7" fontWeight="600" fill="var(--ink)">
          {total}
        </text>
        <text x="21" y="27.5" textAnchor="middle" fontSize="3" fill="var(--mut)">
          employees
        </text>
      </svg>
      <div className="legend">
        <div>
          <i style={{ background: 'var(--ok)' }} />
          Allowed, {allowed}
        </div>
        <div>
          <i style={{ background: 'var(--no)' }} />
          Not allowed, {total - allowed}
        </div>
      </div>
    </div>
  )
}

export function DepartmentBars({ items }) {
  const max = Math.max(1, ...items.map(d => d.count))
  return (
    <div className="bars">
      {items.map((d, i) => (
        <div key={d.name}>
          <span>{d.name}</span>
          <span className="b">
            <motion.i
              style={{ width: `${(d.count / max) * 100}%` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.25 + i * 0.07, duration: 0.8, ease: EASE_OUT }}
            />
          </span>
          <b>{d.count}</b>
        </div>
      ))}
    </div>
  )
}

/** Latest taps. A new tap slides in at the top; older ones move down smoothly. */
export function RecentAttempts({ items }) {
  if (!items.length)
    return (
      <p className="muted" style={{ marginTop: 12 }}>
        No card taps yet.
      </p>
    )
  return (
    <ul className="act">
      <AnimatePresence initial={false}>
        {items.map((l, i) => (
          <motion.li
            key={l.id}
            layout
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0, transition: { delay: i * 0.05 } }}
            exit={{ opacity: 0 }}
          >
            <time dateTime={l.occurredAt}>{fmtTime(l.occurredAt)}</time>
            <Avatar name={l.employeeName} size={32} />
            <span className="who">
              {l.employeeName}
              <small>{l.deviceName}</small>
            </span>
            <ResultBadge value={l.result} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
