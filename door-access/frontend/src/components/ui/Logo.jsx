/** Product mark and name. The door icon swings open a little on hover. */
import { DoorClosed } from 'lucide-react'
import { APP_NAME } from '@/utils/env'

export function Logo({ light }) {
  return (
    <span className={`logo ${light ? 'light' : ''}`}>
      <span className="mk">
        <DoorClosed size={20} aria-hidden />
      </span>
      {APP_NAME}
    </span>
  )
}
