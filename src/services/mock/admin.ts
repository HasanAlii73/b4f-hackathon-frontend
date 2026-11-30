import { AppError } from '@/lib/errors'
import type { AdminOverview } from '@/types/domain'
import { delay } from './db'
import { viewer } from './shared'

const OVERVIEW_EXAMPLE: AdminOverview = {
  users: { shipper: 4, driver: 2, admin: 1, disabled: 1 },
  trips: { scheduled: 3, in_progress: 1, completed: 3, cancelled: 0 },
  loads: { open: 5, matched: 1, delivered: 9, cancelled: 0 },
  requests: { pending: 2, accepted: 1, rejected: 1, delivered: 7, cancelled: 0 },
  stuck: {
    acceptedOnDepartedTrips: 1,
    tripsInProgressOver24h: 0,
    lockedDeliveries: 0,
    openLoadsOlderThan7Days: 2,
  },
  stats: { baselineCostPerKg: 250, platformAvgCostPerKg: 128 },
}

export async function overview(): Promise<AdminOverview> {
  await delay()
  if (viewer().role !== 'admin') {
    throw new AppError('هذا الإجراء متاح للمديرين فقط', 'FORBIDDEN', 403)
  }

  return {
    users: { ...OVERVIEW_EXAMPLE.users },
    trips: { ...OVERVIEW_EXAMPLE.trips },
    loads: { ...OVERVIEW_EXAMPLE.loads },
    requests: { ...OVERVIEW_EXAMPLE.requests },
    stuck: { ...OVERVIEW_EXAMPLE.stuck },
    stats: { ...OVERVIEW_EXAMPLE.stats },
  }
}
