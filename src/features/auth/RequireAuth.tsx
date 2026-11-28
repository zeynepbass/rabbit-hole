import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoader } from '@/components/molecules/PageLoader'
import { ErrorState } from '@/components/molecules/StateViews'
import { useCurrentUser } from './api'

export function RequireAuth() {
  const { data: user, isPending, isError, error, refetch } = useCurrentUser()
  const location = useLocation()
  if (isPending) return <PageLoader label="Oturum kontrol ediliyor" />
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} className="min-h-dvh justify-center" />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <Outlet />
}

export function RedirectIfAuthed() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <PageLoader label="Oturum kontrol ediliyor" />
  if (user) return <Navigate to="/app" replace />
  return <Outlet />
}
