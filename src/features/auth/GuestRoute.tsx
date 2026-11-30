import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { PageLoader } from '@/components/PageLoader'
import { useAuth } from './useAuth'

const GUEST_PATHS = ['/login', '/register']

export function GuestRoute() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader />
  if (status === 'authenticated') {
    const from = (location.state as { from?: Location } | null)?.from
    const fallback =
      user?.role === 'admin'
        ? '/admin'
        : user?.role === 'driver'
          ? '/driver/trips'
          : user?.role === 'shipper'
            ? '/shipper/loads'
            : '/'
    const target = from && !GUEST_PATHS.includes(from.pathname) ? from : fallback
    return <Navigate to={target} replace />
  }
  return <Outlet />
}
