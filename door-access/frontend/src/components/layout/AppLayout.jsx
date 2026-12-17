/**
 * Console frame: sidebar, top bar and the page area.
 * - Sidebar: the active item's highlight slides between items; on phones it becomes a slide-in menu.
 * - Top bar: the title cross-fades on page change; page guide; signed-in admin.
 * - Page area: the leaving page fades out and the new page fades and rises in.
 */
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { DoorOpen, History, LayoutDashboard, LogOut, Menu, Settings, Users, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { employeesApi } from '@/features/employees/api'
import { PAGE_FEATURES } from '@/utils/pageFeatures'
import { Avatar } from '@/components/ui/Avatar'
import { IconButton } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { PageGuide } from './PageGuide'

const MAIN = [
  { to: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: 'employees', label: 'Employees', Icon: Users },
  { to: 'access', label: 'Access control', Icon: DoorOpen },
  { to: 'history', label: 'Access history', Icon: History },
]
const SYSTEM = [
  { to: 'settings', label: 'Settings', Icon: Settings },
]

export function AppLayout() {
  const { admin, signOut } = useAuth()
  const nav = useNavigate()
  const location = useLocation()
  const outlet = useOutlet()
  // The phone menu is open for one address only, so it closes by itself after navigating.
  const [menuFor, setMenuFor] = useState(null)
  const menu = menuFor === location.pathname
  const setMenu = open => setMenuFor(open ? location.pathname : null)
  const page = location.pathname.split('/')[2] ?? 'dashboard'
  const counts = useQuery({ queryKey: ['employees', 'counts', {}], queryFn: () => employeesApi.counts({}) })
  const blocked = counts.data?.notAllowed ?? 0

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])
  useEffect(() => {
    document.title = `${PAGE_FEATURES[page]?.title ?? 'Console'} | Door Access`
  }, [page])

  const link = ({ to, label, Icon }) => (
    <NavLink key={to} to={`/app/${to}`}>
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="nav-pill"
              className="pill"
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            />
          )}
          <Icon size={19} aria-hidden />
          <span>{label}</span>
          {to === 'access' && blocked > 0 && (
            <motion.em
              key={blocked}
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              title={`${blocked} employees not allowed`}
            >
              {blocked}
            </motion.em>
          )}
        </>
      )}
    </NavLink>
  )

  return (
    <div className="app">
      <aside className={`side ${menu ? 'open' : ''}`} aria-label="Main menu">
        <div className="side-top">
          <Logo light />
          <button type="button" className="close-m" onClick={() => setMenu(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <span className="grp">Main menu</span>
        <nav className="side-nav">{MAIN.map(link)}</nav>
        <span className="grp">System</span>
        <nav className="side-nav">{SYSTEM.map(link)}</nav>
        <div className="me">
          <Avatar name={admin?.name ?? 'Admin'} size={36} />
          <div>
            <b>{admin?.name}</b>
            <small>{admin?.email}</small>
          </div>
          <button
            type="button"
            onClick={() => {
              signOut()
              toast.success('Signed out')
              nav('/login')
            }}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <AnimatePresence>
        {menu && (
          <motion.div
            className="scrim-m"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenu(false)}
          />
        )}
      </AnimatePresence>

      <div className="app-main">
        <header className="top">
          <IconButton className="menu" onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu size={20} />
          </IconButton>
          <AnimatePresence mode="wait">
            <motion.h1
              key={page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {PAGE_FEATURES[page]?.title ?? 'Dashboard'}
            </motion.h1>
          </AnimatePresence>
          <PageGuide page={page} />
          <Avatar name={admin?.name ?? 'Admin'} size={34} />
        </header>
        <main className="content" id="main">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              className="page"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
