import type { RouteObject } from 'react-router'
import { DeliverPage } from './DeliverPage'
import { MyTrucksPage } from './MyTrucksPage'
import { MyTripsPage } from './MyTripsPage'
import { RequestsPage } from './RequestsPage'
import { TripDetailsPage } from './TripDetailsPage'
import { AddTripPage } from './pages/AddTripPage'

// absolute paths; role protection is applied where these are mounted in src/app/router.tsx
export const driverRoutes: RouteObject[] = [
  { path: '/driver/trucks', element: <MyTrucksPage /> },
  { path: '/driver/trips/new', element: <AddTripPage /> },
  { path: '/driver/trips', element: <MyTripsPage /> },
  { path: '/driver/trips/:id', element: <TripDetailsPage /> },
  { path: '/driver/requests', element: <RequestsPage /> },
  { path: '/driver/requests/:id/deliver', element: <DeliverPage /> },
]
