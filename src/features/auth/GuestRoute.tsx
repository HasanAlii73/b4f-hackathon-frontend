import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { PageLoader } from '@/components/PageLoader'
import { useAuth } from './useAuth'

const GUEST_PATHS = ['/login', '/register']

export function GuestRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader />
  if (status === 'authenticated') {
    const from = (location.state as { from?: Location } | null)?.from
    const target = from && !GUEST_PATHS.includes(from.pathname) ? from : '/'
    return <Navigate to={target} replace />
  }
  return <Outlet />
}
