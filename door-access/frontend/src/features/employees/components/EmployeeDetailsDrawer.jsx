/** Employee details: profile, door access switch, every stored field, and the employee's recent door activity. */
import { motion } from 'motion/react'
import { Pencil } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { ResultBadge, StatusBadge } from '@/components/ui/Badges'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Feedback'
import { Drawer } from '@/components/ui/Overlay'
import { Toggle } from '@/components/ui/Toggle'
import { useAccessLogs } from '@/features/history/api'
import { fmtDateTime } from '@/utils/format'

export function EmployeeDetailsDrawer({ employee: e, onClose, onEdit, onToggle, toggling }) {
  const ok = e.accessStatus === 'ALLOWED'
  const activity = useAccessLogs({ search: e.employeeId, size: 5 })
  return (
    <Drawer
      title="Employee details"
      onClose={onClose}
      footer={
        <Button size="sm" icon={<Pencil size={16} />} onClick={onEdit}>
          Edit details
        </Button>
      }
    >
      <motion.div
        className="profile"
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.12, duration: 0.4 }}
      >
        <Avatar name={e.name} size={64} />
        <div>
          <h3>{e.name}</h3>
          <p>
            {e.employeeId}, {e.department}
          </p>
        </div>
      </motion.div>
      <div className="accbox">
        <span>
          <b>Door access</b>
          <br />
          <small className="muted">{ok ? `Can open ${e.deviceName}` : `Blocked at ${e.deviceName}`}</small>
        </span>
        <span className="r">
          <StatusBadge value={e.accessStatus} />
          <Toggle on={ok} disabled={toggling} label={`Door access for ${e.name}`} onChange={onToggle} />
        </span>
      </div>
      <motion.dl
        className="info"
        initial="h"
        animate="s"
        variants={{ s: { transition: { staggerChildren: 0.04, delayChildren: 0.2 } } }}
      >
        {[
          ['Record ID', `#${e.id}`],
          ['Employee ID', e.employeeId],
          ['Department', e.department],
          ['RFID number', e.rfid],
          ['Device ID', e.deviceId],
          ['Device name', e.deviceName],
          ['Added', fmtDateTime(e.createdAt)],
          ['Last updated', fmtDateTime(e.updatedAt)],
        ].map(([k, v]) => (
          <motion.div key={k} variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0 } }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </motion.div>
        ))}
      </motion.dl>
      <h3 className="subh">Recent door activity</h3>
      {activity.isPending ? (
        <div style={{ display: 'grid', gap: 10 }}>
          <Skeleton />
          <Skeleton />
          <Skeleton w="70%" />
        </div>
      ) : !activity.data?.content.length ? (
        <p className="muted">No card taps recorded yet. Test this card on the Access history page.</p>
      ) : (
        <ul className="act">
          {activity.data.content.map(l => (
            <li key={l.id}>
              <span className="who">
                {l.deviceName}
                <small>
                  {fmtDateTime(l.occurredAt)}, {l.reason}
                </small>
              </span>
              <ResultBadge value={l.result} />
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  )
}
