import type { RouteObject } from 'react-router'
import { AddLoadPage } from './pages/AddLoadPage'
import { MatchResultsPage } from './pages/MatchResultsPage'
import { MyLoadsPage } from './pages/MyLoadsPage'
import { MyRequestsPage } from './pages/MyRequestsPage'
import { RequestDetailsPage } from './pages/RequestDetailsPage'

// absolute paths; role protection is applied where these are mounted in src/app/router.tsx
export const shipperRoutes: RouteObject[] = [
  { path: '/shipper/loads/new', element: <AddLoadPage /> },
  { path: '/shipper/loads', element: <MyLoadsPage /> },
  { path: '/shipper/loads/:id/matches', element: <MatchResultsPage /> },
  { path: '/shipper/requests', element: <MyRequestsPage /> },
  { path: '/shipper/requests/:id', element: <RequestDetailsPage /> },
]
