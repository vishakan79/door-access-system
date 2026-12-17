/**
 * Who is signed in. Keeps the JWT (via tokenStore), restores the session on page load by asking
 * /auth/me, and signs out automatically when any request answers 401 (expired or revoked token).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { onUnauthorized, tokenStore } from '@/utils/http'
import { authApi } from '@/features/auth/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const qc = useQueryClient()
  const [admin, setAdmin] = useState(null)
  const [status, setStatus] = useState(() => (tokenStore.get() ? 'checking' : 'signed-out'))

  const signOut = useCallback(
    reason => {
      tokenStore.set(null)
      setAdmin(null)
      setStatus('signed-out')
      qc.clear() // no cached data from this session survives sign-out
      if (reason) toast.error(reason)
    },
    [qc],
  )

  // Restore a saved session: the token is only trusted once the server accepts it.
  useEffect(() => {
    if (status !== 'checking') return
    authApi
      .me()
      .then(a => {
        setAdmin(a)
        setStatus('signed-in')
      })
      .catch(() => {
        tokenStore.set(null)
        setStatus('signed-out')
      })
  }, [status])

  // Any 401 on an authenticated request ends the session.
  useEffect(() => {
    onUnauthorized(() => signOut('Your session has expired. Sign in again.'))
    return () => onUnauthorized(null)
  }, [signOut])

  const signIn = useCallback(async (email, password) => {
    const res = await authApi.login(email.trim(), password)
    tokenStore.set(res.token)
    setAdmin(res.admin)
    setStatus('signed-in')
    return res.admin
  }, [])

  const value = useMemo(() => ({ status, admin, signIn, signOut }), [status, admin, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
