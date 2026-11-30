import type { RouteObject } from 'react-router'
import { AdminDashboardPage } from './AdminDashboardPage'

// absolute paths; role protection is applied where these are mounted in src/app/router.tsx
export const adminRoutes: RouteObject[] = [{ path: '/admin', element: <AdminDashboardPage /> }]
