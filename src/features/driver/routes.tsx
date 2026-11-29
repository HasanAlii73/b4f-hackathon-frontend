import type { ReactNode } from 'react'
import { MyTrucksPage } from './MyTrucksPage'
import { DeliverPage } from './DeliverPage'
import { MyTripsPage } from './MyTripsPage'
import { RequestsPage } from './RequestsPage'
import { TripDetailsPage } from './TripDetailsPage'

export type DriverRoute = {
  path: string
  element: ReactNode
}

// TODO: expand as driver/stats pages are added; Hasan wires these into src/app/router.tsx
export const driverRoutes: DriverRoute[] = [{ path: 'driver/trucks', element: <MyTrucksPage /> }]
export const driverRoutes: DriverRoute[] = [
  { path: 'driver/trips', element: <MyTripsPage /> },
  { path: 'driver/trips/:id', element: <TripDetailsPage /> },
  { path: 'driver/requests', element: <RequestsPage /> },
  { path: 'driver/requests/:id/deliver', element: <DeliverPage /> },
]
