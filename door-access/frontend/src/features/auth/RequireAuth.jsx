/** Route guard: shows a loader while the saved session is checked, and sends signed-out users to /login. */

import { Navigate, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export function RequireAuth({ children }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'checking') {
    return (
      <div className="boot">
        <LoaderCircle className="spin" size={28} />
        <span>Checking your session…</span>
      </div>
    )
  }
  if (status === 'signed-out') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
