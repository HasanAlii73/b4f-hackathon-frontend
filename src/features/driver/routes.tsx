import type { ReactNode } from 'react'
import { MyTrucksPage } from './MyTrucksPage'

export type DriverRoute = {
  path: string
  element: ReactNode
}

// TODO: expand as driver/stats pages are added; Hasan wires these into src/app/router.tsx
export const driverRoutes: DriverRoute[] = [{ path: 'driver/trucks', element: <MyTrucksPage /> }]
