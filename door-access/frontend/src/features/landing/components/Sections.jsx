/**
 * Landing sections below the hero. Each one animates as it scrolls into view:
 * strip items and feature cards rise in one after another; "How it works" draws a progress line
 * down the steps as you scroll; the team band photo moves with parallax.
 */
import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import {
  CreditCard,
  Cpu,
  DoorOpen,
  History,
  LayoutDashboard,
  ListChecks,
  LogIn,
  ShieldCheck,
  ToggleRight,
  UserPlus,
  Users,
} from 'lucide-react'
import tap from '@/assets/tap.jpg'
import team from '@/assets/team.jpg'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { Parallax, Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { scrollToId } from '@/components/motion/SmoothScroll'
import { FULL_NAME } from '@/utils/env'

export function TrustStrip() {
  const items = [
    [CreditCard, 'RFID ready', 'Uses the cards and readers you already have'],
    [ToggleRight, 'One-click control', 'Allow or block access at any time'],
    [History, 'Full history', 'Every attempt logged with time and door'],
    [ShieldCheck, 'Attendance safe', 'Punch-in and punch-out data stays untouched'],
  ]
  return (
    <RevealGroup className="strip">
      {items.map(([Icon, t, d]) => (
        <RevealItem key={t}>
          <span className="tile">
            <Icon size={22} aria-hidden />
          </span>
          <span>
            <b>{t}</b>
            <small>{d}</small>
          </span>
        </RevealItem>
      ))}
    </RevealGroup>
  )
}

const FEATURES = [
  [
    LayoutDashboard,
    'Admin dashboard',
    'Total employees, allowed and denied counts, and registered RFID cards at a glance.',
  ],
  [
    Users,
    'Employee management',
    'Search by name or ID, filter by department and access status, and view full details.',
  ],
  [DoorOpen, 'Door access permission', 'Set each employee to Allowed or Not Allowed. Changes apply immediately.'],
  [
    UserPlus,
    'Add and edit employees',
    'Validated forms stop duplicate employee IDs and RFID numbers before they are saved.',
  ],
  [ListChecks, 'Access history', 'See who tried which door, when, and whether access was granted or denied.'],
  [Cpu, 'Device registry', 'Every card is linked to a device ID and door name, so records stay traceable.'],
]

export function FeatureGrid() {
  return (
    <section className="sec" id="features">
      <Reveal className="sec-head">
        <h2>Everything an admin needs to manage door access</h2>
        <p>Built on top of your existing employee attendance records, so there is nothing to re-enter.</p>
      </Reveal>
      <RevealGroup className="features" gap={0.07}>
        {FEATURES.map(([Icon, t, d]) => (
          <RevealItem
            key={t}
            className="feat"
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <span className="tile">
              <Icon size={22} aria-hidden />
            </span>
            <h3>{t}</h3>
            <p>{d}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}

const FIELDS = [
  ['Employee Name', 'Arun Kumar'],
  ['Employee ID', 'EMP-1001'],
  ['Department', 'Engineering'],
  ['RFID Number', 'RF-4821-6747'],
  ['Device ID', 'DEV-101'],
  ['Device Name', 'Main Entrance'],
  ['Access Status', 'Allowed / Not Allowed'],
]

/** The employee record the console works with: the existing attendance fields plus the new Access Status. */
export function RecordFields() {
  return (
    <section className="sec fields" id="records">
      <Reveal className="sec-head">
        <h2>One employee record, one door decision</h2>
        <p>
          The console reads the employee details already stored for attendance and adds a single new field, Access
          Status. Punch-in and punch-out records are never changed.
        </p>
      </Reveal>
      <RevealGroup className="field-list" gap={0.05}>
        {FIELDS.map(([label, example], i) => (
          <RevealItem key={label} className={`field-chip ${i === FIELDS.length - 1 ? 'new' : ''}`}>
            <small>{label}</small>
            <b>{example}</b>
            {i === FIELDS.length - 1 && <em>New</em>}
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}

const STEPS = [
  ['Register the employee', 'Add name, employee ID, department and RFID card number.'],
  ['Assign a door device', 'Link the card to a device ID such as Main Entrance or Server Room.'],
  ['Set access status', 'Choose Allowed or Not Allowed. The reader follows your decision.'],
]

export function HowItWorks() {
  const steps = useRef(null)
  const { scrollYProgress } = useScroll({ target: steps, offset: ['start 80%', 'end 55%'] })
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <section className="split" id="how">
      <Parallax speed={0.08} className="split-img">
        <img src={tap} alt="An employee taps an RFID card on an office door reader" />
      </Parallax>
      <div className="txt">
        <Reveal className="sec-head" style={{ margin: 0 }}>
          <h2>How it works</h2>
          <p>Three steps from a new joiner to an open door.</p>
        </Reveal>
        <div className="steps" ref={steps}>
          <span className="rail" aria-hidden>
            <motion.i style={{ scaleY: line }} />
          </span>
          {STEPS.map(([t, d], i) => (
            <Reveal key={t} dir="right" delay={i * 0.12} className="step">
              <span className="n">{i + 1}</span>
              <div>
                <b>{t}</b>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TeamBand({ onEnter }) {
  return (
    <section className="band" id="teams">
      <Parallax speed={0.12} className="band-img">
        <img src={team} alt="" />
      </Parallax>
      <div className="in">
        <Reveal>
          <h2>Made for HR, admin and security teams</h2>
          <p>Give your team a clear view of who can enter which door, without touching attendance records.</p>
        </Reveal>
        <Reveal dir="left">
          <Button variant="white" icon={<LogIn size={18} />} onClick={onEnter}>
            Open admin console
          </Button>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer({ onEnter }) {
  return (
    <footer className="foot" id="contact">
      <div>
        <Logo light />
        <p className="about">{FULL_NAME}. Manage employee door access with RFID cards.</p>
      </div>
      <div>
        <b>Product</b>
        <button type="button" onClick={onEnter}>
          Dashboard
        </button>
        <button type="button" onClick={onEnter}>
          Employees
        </button>
        <button type="button" onClick={onEnter}>
          Access history
        </button>
      </div>
      <div>
        <b>Learn</b>
        <button type="button" onClick={() => scrollToId('features')}>
          Features
        </button>
        <button type="button" onClick={() => scrollToId('how')}>
          How it works
        </button>
        <button type="button" onClick={() => scrollToId('teams')}>
          For teams
        </button>
      </div>
      <div>
        <b>Contact</b>
        <span>support@company.com</span>
        <span>+91 44 4000 1234</span>
        <span>Chennai, India</span>
      </div>
      <div className="copy">
        <span>
          © {new Date().getFullYear()} {FULL_NAME}
        </span>
        <span>Door hardware is simulated in this version.</span>
      </div>
    </footer>
  )
}
