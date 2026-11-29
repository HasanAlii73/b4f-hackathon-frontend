import type { RouteObject } from 'react-router'
import { StatsPage } from './StatsPage'

// absolute path; mounted inside the authenticated layout in src/app/router.tsx
export const statsRoutes: RouteObject[] = [{ path: '/stats', element: <StatsPage /> }]
