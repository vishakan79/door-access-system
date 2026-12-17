/**
 * Access control page.
 * Features: organisation-wide allowed vs not allowed bar, one card per employee with an access switch,
 * search, department filter, All / Allowed / Not allowed tabs, multi-select with a floating bulk bar
 * (allow or block together), confirmation before blocking. Cards re-flow smoothly when filters change.
 */
import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Building2, CreditCard, DoorOpen, Lock, LockOpen, SearchX } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/Badges'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { FilterSelect, SearchInput } from '@/components/ui/Field'
import { ConfirmDialog } from '@/components/ui/Overlay'
import lobbyImg from '@/assets/lobby.jpg'
import { PageHeader } from '@/components/ui/PageHeader'
import { TabPanel, Tabs } from '@/components/ui/Tabs'
import { Toggle } from '@/components/ui/Toggle'
import { EASE_OUT } from '@/components/motion/presets'
import { plural } from '@/utils/format'
import { useDebounce } from '@/hooks/useDebounce'
import { useDepartments, useEmployeeCounts, useEmployees, useSetAccess, useSetAccessBulk } from '../employees/hooks'

const TABS = ['ALL', 'ALLOWED', 'NOT_ALLOWED']

export default function AccessControlPage() {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [tab, setTab] = useState('ALL')
  const [selected, setSelected] = useState([])
  const [confirm, setConfirm] = useState(false)
  const q = useDebounce(search.trim(), 300)

  const list = useEmployees({
    search: q,
    department: dept,
    status: tab === 'ALL' ? undefined : tab,
    size: 100,
    sort: 'name,asc',
  })
  const totals = useEmployeeCounts({})
  const tabCounts = useEmployeeCounts({ search: q, department: dept })
  const departments = useDepartments()
  const setAccess = useSetAccess()
  const bulk = useSetAccessBulk()

  const rows = useMemo(() => list.data?.content ?? [], [list.data])
  const visible = rows.map(e => e.id)
  const allSelected = visible.length > 0 && visible.every(id => selected.includes(id))
  const allowed = totals.data?.allowed ?? 0
  const all = totals.data?.all ?? 0

  const flip = id => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]))
  const toggleOne = e => {
    const status = e.accessStatus === 'ALLOWED' ? 'NOT_ALLOWED' : 'ALLOWED'
    setAccess.mutate(
      { id: e.id, status },
      {
        onSuccess: () => toast.success(`${e.name}: access ${status === 'ALLOWED' ? 'allowed' : 'not allowed'}`),
        onError: err => toast.error(err.message),
      },
    )
  }
  const applyBulk = status =>
    bulk.mutate(
      { ids: selected, status },
      {
        onSuccess: r => {
          toast.success(`${plural(r.updated, 'employee')} set to ${status === 'ALLOWED' ? 'Allowed' : 'Not Allowed'}`)
          setSelected([])
          setConfirm(false)
        },
        onError: err => {
          toast.error(err.message)
          setConfirm(false)
        },
      },
    )

  return (
    <>
      <PageHeader
        title="Door access permission"
        text="Allow or block employees at any time. The door reader follows the status set here."
        image={lobbyImg}
      />

      <section className="card meter">
        <div className="lbl">
          <b>Current access across the organisation</b>
          <span className="muted">{plural(all, 'employee')}</span>
        </div>
        <div className="bar" role="img" aria-label={`${allowed} allowed, ${all - allowed} not allowed`}>
          <motion.i
            initial={{ width: 0 }}
            animate={{ width: `${all ? (allowed / all) * 100 : 0}%` }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        </div>
        <div className="lbl">
          <span className="res ok">
            <LockOpen size={15} aria-hidden /> {allowed} allowed
          </span>
          <span className="res no">
            <Lock size={15} aria-hidden /> {all - allowed} not allowed
          </span>
        </div>
      </section>

      <div className="toolbar">
        <SearchInput
          label="Search by employee name or ID"
          placeholder="Search by employee name or ID"
          value={search}
          onChange={setSearch}
        />
        <FilterSelect
          icon={<Building2 size={16} aria-hidden />}
          label="Filter by department"
          value={dept}
          onChange={setDept}
        >
          <option value="">All departments</option>
          {departments.data?.map(d => (
            <option key={d}>{d}</option>
          ))}
        </FilterSelect>
        <label className="chk btn plain">
          <input
            type="checkbox"
            checked={allSelected}
            disabled={!visible.length}
            onChange={() =>
              setSelected(
                allSelected ? selected.filter(id => !visible.includes(id)) : [...new Set([...selected, ...visible])],
              )
            }
          />
          Select all shown
        </label>
      </div>

      <Tabs
        label="Access status"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'ALL', label: 'All', count: tabCounts.data?.all },
          { id: 'ALLOWED', label: 'Allowed', count: tabCounts.data?.allowed },
          { id: 'NOT_ALLOWED', label: 'Not allowed', count: tabCounts.data?.notAllowed },
        ]}
      />

      <TabPanel id={tab} index={TABS.indexOf(tab)}>
        {list.isPending ? (
          <div className="cards">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="card emp">
                <Skeleton h={44} />
                <Skeleton w="70%" />
                <Skeleton w="50%" />
              </div>
            ))}
          </div>
        ) : list.isError ? (
          <div className="card">
            <ErrorState error={list.error} onRetry={() => list.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={<SearchX size={26} />}
              title="No employees match"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('')
                    setDept('')
                    setTab('ALL')
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <motion.div className="cards" layout>
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((e, i) => {
                const on = selected.includes(e.id)
                return (
                  <motion.article
                    key={e.id}
                    layout
                    className={`card emp ${on ? 'sel' : ''}`}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1, transition: { delay: Math.min(i, 12) * 0.03 } }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    whileHover={{ y: -3 }}
                  >
                    <div className="hd">
                      <Avatar name={e.name} size={44} />
                      <div>
                        <b>{e.name}</b>
                        <small>
                          {e.employeeId}, {e.department}
                        </small>
                      </div>
                      <label className="chk">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => flip(e.id)}
                          aria-label={`Select ${e.name}`}
                        />
                      </label>
                    </div>
                    <div className="meta">
                      <span>
                        <DoorOpen size={15} aria-hidden /> {e.deviceName} ({e.deviceId})
                      </span>
                      <span>
                        <CreditCard size={15} aria-hidden /> {e.rfid}
                      </span>
                    </div>
                    <div className="ft">
                      <StatusBadge value={e.accessStatus} />
                      <Toggle
                        on={e.accessStatus === 'ALLOWED'}
                        label={`Door access for ${e.name}`}
                        onChange={() => toggleOne(e)}
                      />
                    </div>
                  </motion.article>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </TabPanel>

      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            className="bulk"
            role="region"
            aria-label="Bulk actions"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          >
            <b>
              <motion.span
                key={selected.length}
                initial={{ scale: 1.4 }}
                animate={{ scale: 1 }}
                style={{ display: 'inline-block' }}
              >
                {selected.length}
              </motion.span>{' '}
              selected
            </b>
            <Button
              variant="success"
              size="sm"
              icon={<LockOpen size={16} />}
              loading={bulk.isPending}
              onClick={() => applyBulk('ALLOWED')}
            >
              Allow access
            </Button>
            <Button variant="danger" size="sm" icon={<Lock size={16} />} onClick={() => setConfirm(true)}>
              Block access
            </Button>
            <Button variant="plain" size="sm" onClick={() => setSelected([])}>
              Clear
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirm && (
          <ConfirmDialog
            danger
            title={`Block access for ${plural(selected.length, 'employee')}?`}
            text="Their RFID cards will be denied at the door until you allow access again. Attendance records are not affected."
            action="Block access"
            loading={bulk.isPending}
            onConfirm={() => applyBulk('NOT_ALLOWED')}
            onCancel={() => setConfirm(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
