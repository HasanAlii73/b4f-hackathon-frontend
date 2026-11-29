import type { ReactNode } from 'react'
import { AddTripPage } from './AddTripPage'

export type DriverRoute = {
  path: string
  element: ReactNode
}

// TODO: expand as driver/stats pages are added; Hasan wires these into src/app/router.tsx
export const driverRoutes: DriverRoute[] = [{ path: 'driver/trips/new', element: <AddTripPage /> }]
