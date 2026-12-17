/**
 * Root component: query cache, theme, sign-in, routes and toast messages.
 *  QueryClientProvider - server data cache (4xx errors are not retried: retrying cannot fix them)
 *  AuthProvider        - signed-in admin and JWT
 *  MotionConfig        - respects "reduce motion" in the operating system
 *  Toaster             - success and error messages (top centre, clear of forms and buttons)
 * Pages are lazy-loaded: each is fetched the first time it is opened. Console routes sit behind <RequireAuth>.
 */
import { lazy, Suspense, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import { LoaderCircle } from 'lucide-react'
import { ApiError } from '@/utils/http'
import { AuthProvider } from '@/context/AuthContext'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { AppLayout } from '@/components/layout/AppLayout'

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 20_000,
        refetchOnWindowFocus: true,
        retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
      },
      mutations: { retry: false },
    },
  })
}

const LandingPage = lazy(() => import('@/features/landing/LandingPage'))
const LoginPage = lazy(() => import('@/features/auth/LoginPage'))
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const EmployeesPage = lazy(() => import('@/features/employees/EmployeesPage'))
const AccessControlPage = lazy(() => import('@/features/access/AccessControlPage'))
const HistoryPage = lazy(() => import('@/features/history/HistoryPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const NotFoundPage = lazy(() => import('@/components/NotFoundPage'))

const Loading = () => (
  <div className="boot">
    <LoaderCircle className="spin" size={28} />
    <span>Loading…</span>
  </div>
)
const page = el => <Suspense fallback={<Loading />}>{el}</Suspense>

const routes = [
  { path: '/', element: page(<LandingPage />) },
  { path: '/login', element: page(<LoginPage />) },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <Suspense fallback={<Loading />}>
          <AppLayout />
        </Suspense>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: page(<DashboardPage />) },
      { path: 'employees', element: page(<EmployeesPage />) },
      { path: 'access', element: page(<AccessControlPage />) },
      { path: 'history', element: page(<HistoryPage />) },
      { path: 'settings', element: page(<SettingsPage />) },
    ],
  },
  { path: '*', element: page(<NotFoundPage />) },
]

export const router = createBrowserRouter([
  { element: <Outlet />, children: routes },
])

export default function App() {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MotionConfig reducedMotion="user">
            <RouterProvider router={router} />
            <Toaster
              position="top-center"
              richColors
              closeButton
              duration={4000}
              toastOptions={{ className: 'toast' }}
            />
          </MotionConfig>
        </AuthProvider>
    </QueryClientProvider>
  )
}
