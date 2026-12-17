/**
 * Employee table: all required columns, click a heading to sort (again to reverse),
 * access switch per row, view and edit actions. Rows rise in one after another when the
 * page or filter changes, and an access change pops the badge.
 */
import { motion } from 'motion/react'
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/Badges'
import { IconButton } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'

const COLUMNS = [
  ['employeeId', 'Employee ID'],
  ['name', 'Employee name'],
  ['department', 'Department'],
  ['rfid', 'RFID number'],
  ['deviceId', 'Device ID'],
  ['deviceName', 'Device name'],
  ['accessStatus', 'Access status'],
]

export function EmployeeTable({ rows, sort, onSort, onToggle, onView, onEdit, pending, pageKey }) {
  const [field, dir] = sort.split(',')
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.map(([k, label]) => {
              const active = field === k
              return (
                <th key={k} aria-sort={active ? (dir === 'desc' ? 'descending' : 'ascending') : 'none'}>
                  <button
                    type="button"
                    className={`th-sort ${active ? 'on' : ''}`}
                    onClick={() => onSort(`${k},${active && dir === 'asc' ? 'desc' : 'asc'}`)}
                  >
                    {label}
                    {active ? (
                      dir === 'desc' ? (
                        <ArrowDown size={14} />
                      ) : (
                        <ArrowUp size={14} />
                      )
                    ) : (
                      <ArrowUpDown size={14} className="faint" />
                    )}
                  </button>
                </th>
              )
            })}
            <th>Door access</th>
            <th>Actions</th>
          </tr>
        </thead>
        <motion.tbody key={pageKey} initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.03 } } }}>
          {rows.map(e => (
            <motion.tr
              key={e.id}
              variants={{ h: { opacity: 0, y: 10 }, s: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
            >
              <td className="num">{e.employeeId}</td>
              <td>
                <span className="nm">
                  <Avatar name={e.name} size={34} />
                  <button type="button" onClick={() => onView(e)}>
                    {e.name}
                  </button>
                </span>
              </td>
              <td>{e.department}</td>
              <td className="num">{e.rfid}</td>
              <td className="num">{e.deviceId}</td>
              <td>{e.deviceName}</td>
              <td>
                <StatusBadge value={e.accessStatus} />
              </td>
              <td>
                <Toggle
                  on={e.accessStatus === 'ALLOWED'}
                  disabled={pending.has(e.id)}
                  label={`Door access for ${e.name}`}
                  onChange={() => onToggle(e)}
                />
              </td>
              <td>
                <span className="acts">
                  <IconButton onClick={() => onView(e)} aria-label={`View ${e.name}`}>
                    <Eye size={16} />
                  </IconButton>
                  <IconButton onClick={() => onEdit(e)} aria-label={`Edit ${e.name}`}>
                    <Pencil size={16} />
                  </IconButton>
                </span>
              </td>
            </motion.tr>
          ))}
        </motion.tbody>
      </table>
    </div>
  )
}
