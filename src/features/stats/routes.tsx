import type { ReactNode } from 'react'
import { StatsPage } from './StatsPage'

export type StatsRoute = {
  path: string
  element: ReactNode
}

// TODO: Hasan wires these into src/app/router.tsx
export const statsRoutes: StatsRoute[] = [{ path: 'stats', element: <StatsPage /> }]
