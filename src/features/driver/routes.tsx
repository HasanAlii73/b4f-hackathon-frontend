import type { ReactNode } from 'react'
import { MyTripsPage } from './MyTripsPage'

export type DriverRoute = {
  path: string
  element: ReactNode
}

// TODO: expand as driver/stats pages are added; Hasan wires these into src/app/router.tsx
export const driverRoutes: DriverRoute[] = [{ path: 'driver/trips', element: <MyTripsPage /> }]
