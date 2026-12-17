/**
 * Dashboard.
 * Features: greeting banner, four clickable summary cards (total, allowed, not allowed, RFID cards),
 * access ring, department bars and the five latest attempts (auto-refresh every 30 s).
 * Shows skeletons while loading and a retry panel if the API fails.
 */
import { useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import office from '@/assets/office.jpg'
import { Button } from '@/components/ui/Button'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { useAuth } from '@/context/AuthContext'
import { greeting } from '@/utils/format'
import { useDashboard } from './api'
import { AccessRing, DepartmentBars, KpiCards, RecentAttempts } from './components/Widgets'

function DashboardSkeleton() {
  return (
    <>
      <div className="kpis">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="card kpi">
            <Skeleton w={44} h={44} r={10} />
            <span style={{ flex: 1, display: 'grid', gap: 8 }}>
              <Skeleton w="60%" />
              <Skeleton w="40%" h={30} />
              <Skeleton w="70%" />
            </span>
          </div>
        ))}
      </div>
      <div className="grid3">
        {[0, 1, 2].map(i => (
          <div key={i} className="card pad" style={{ display: 'grid', gap: 14 }}>
            <Skeleton w="50%" h={18} />
            {[0, 1, 2, 3, 4].map(j => (
              <Skeleton key={j} />
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

export default function DashboardPage() {
  const nav = useNavigate()
  const { admin } = useAuth()
  const { data, isPending, isError, error, refetch } = useDashboard()

  return (
    <>
      <section className="welcome">
        <img src={office} alt="" />
        <div>
          <h2>
            {greeting()}, {admin?.name.split(' ')[0] ?? 'Admin'}
          </h2>
          <p>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
            .{' '}
            {data
              ? `${data.allowed} of ${data.totalEmployees} employees currently have door access.`
              : 'Loading today’s activity…'}
          </p>
        </div>
        <Button variant="white" icon={<UserPlus size={18} />} onClick={() => nav('/app/employees?add=1')}>
          Add employee
        </Button>
      </section>

      {isPending && <DashboardSkeleton />}
      {isError && (
        <div className="card">
          <ErrorState error={error} onRetry={() => refetch()} />
        </div>
      )}
      {data && (
        <>
          <KpiCards d={data} />
          <div className="grid3">
            <section className="card pad">
              <h3>Access status</h3>
              <AccessRing allowed={data.allowed} total={data.totalEmployees} />
            </section>
            <section className="card pad">
              <h3>Employees by department</h3>
              <DepartmentBars items={data.departments} />
            </section>
            <section className="card pad">
              <h3>
                Recent access attempts{' '}
                <button type="button" className="link" onClick={() => nav('/app/history')}>
                  View all
                </button>
              </h3>
              <RecentAttempts items={data.recentAttempts} />
            </section>
          </div>
        </>
      )}
    </>
  )
}
