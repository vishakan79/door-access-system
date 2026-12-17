/**
 * Access history page.
 * Features: today's attempts / granted / denied, All / Granted / Denied tabs,
 * search by employee name or ID, newest-first table with pages.
 */
import { useState } from 'react'
import { motion } from 'motion/react'
import { Activity, CircleX, SearchX, ShieldCheck } from 'lucide-react'
import tapImg from '@/assets/tap.jpg'
import { Avatar } from '@/components/ui/Avatar'
import { ResultBadge } from '@/components/ui/Badges'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, Skeleton, SkeletonRows } from '@/components/ui/Feedback'
import { SearchInput } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { TabPanel, Tabs } from '@/components/ui/Tabs'
import { CountUp } from '@/components/motion/CountUp'
import { rise, stagger } from '@/components/motion/presets'
import { fmtDateTime } from '@/utils/format'
import { useDebounce } from '@/hooks/useDebounce'
import { useAccessLogs, useAccessStats } from './api'

const TABS = ['ALL', 'GRANTED', 'DENIED']
const SIZE = 15

export default function HistoryPage() {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('ALL')
  const [page, setPage] = useState(0)
  const q = useDebounce(search.trim(), 300)
  const query = { search: q, result: tab === 'ALL' ? undefined : tab, page, size: SIZE }
  const logs = useAccessLogs(query)
  const stats = useAccessStats()
  const newestId = logs.data?.content[0]?.id

  const change = fn => {
    fn()
    setPage(0)
  }

  return (
    <>
      <PageHeader title="Access history" text="Every card tap with the employee, time, result and door." image={tapImg} />

      <div className="hist-top">
        <motion.div className="stats3" variants={stagger(0.08)} initial="hidden" animate="show">
          {[
            { l: 'Attempts today', v: stats.data?.attempts, I: Activity, t: '' },
            { l: 'Granted today', v: stats.data?.granted, I: ShieldCheck, t: 'ok' },
            { l: 'Denied today', v: stats.data?.denied, I: CircleX, t: 'no' },
          ].map(s => (
            <motion.div className="card kpi col" key={s.l} variants={rise}>
              <span className={`tile ${s.t}`}>
                <s.I size={20} aria-hidden />
              </span>
              <span>
                <small>{s.l}</small>
                <span className={`v ${s.t}`}>
                  {s.v === undefined ? <Skeleton w={40} h={30} /> : <CountUp value={s.v} />}
                </span>
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="toolbar">
        <SearchInput
          label="Search by employee name or ID"
          placeholder="Search by employee name or ID"
          value={search}
          onChange={v => change(() => setSearch(v))}
        />
      </div>

      <section className="card">
        <Tabs
          label="Access result"
          value={tab}
          onChange={t => change(() => setTab(t))}
          items={[
            { id: 'ALL', label: 'All attempts' },
            { id: 'GRANTED', label: 'Granted' },
            { id: 'DENIED', label: 'Denied' },
          ]}
        />
        <TabPanel id={tab} index={TABS.indexOf(tab)}>
          {logs.isPending ? (
            <SkeletonRows rows={8} cols={5} />
          ) : logs.isError ? (
            <ErrorState error={logs.error} onRetry={() => logs.refetch()} />
          ) : !logs.data?.content.length ? (
            <EmptyState
              icon={<SearchX size={26} />}
              title="No records match"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    change(() => {
                      setSearch('')
                      setTab('ALL')
                    })
                  }
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className={logs.isPlaceholderData ? 'is-refreshing' : ''}>
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Employee name</th>
                      <th>Employee ID</th>
                      <th>Date and time</th>
                      <th>Access result</th>
                      <th>Door device</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <motion.tbody
                    key={`${page}-${tab}-${q}`}
                    initial="h"
                    animate="s"
                    variants={{ s: { transition: { staggerChildren: 0.025 } } }}
                  >
                    {logs.data.content.map(l => (
                      <motion.tr
                        key={l.id}
                        className={l.id === newestId && page === 0 ? 'fresh' : ''}
                        variants={{ h: { opacity: 0, y: 8 }, s: { opacity: 1, y: 0 } }}
                      >
                        <td>
                          <span className="nm">
                            <Avatar name={l.employeeName} size={30} />
                            {l.employeeName}
                          </span>
                        </td>
                        <td className="num">{l.employeeId ?? '—'}</td>
                        <td className="num">{fmtDateTime(l.occurredAt)}</td>
                        <td>
                          <ResultBadge value={l.result} />
                        </td>
                        <td>{l.deviceName}</td>
                        <td className="muted">{l.reason}</td>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                </table>
              </div>
              <Pagination
                page={logs.data.page}
                totalPages={logs.data.totalPages}
                totalElements={logs.data.totalElements}
                size={logs.data.size}
                noun="records"
                onChange={setPage}
              />
            </div>
          )}
        </TabPanel>
      </section>
    </>
  )
}
