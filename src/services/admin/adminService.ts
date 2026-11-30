import { me as getAuthMe } from '@/services/authService'
import { getCorridorStats as getSharedCorridorStats } from '@/services/driver/statsService'
import type { Me } from '@/types/domain'

// Contract v0.2: these stay null until the first delivery / trip start.
export type AdminCorridorStats = {
  baselineCostPerKg: number
  platformAvgCostPerKg: number | null
  savingsPercent: number | null
  avgOccupancyPercent: number | null
  deliveredRequests: number
  deliveredKg: number
  returnTripsWithLoad: number
}

// Reuses the existing corridor stats service (GET /stats/corridor) — not duplicated.
export async function getCorridorStats(): Promise<AdminCorridorStats> {
  return getSharedCorridorStats()
}

// Reuses authService.me (GET /auth/me) — mock handled by mockAuth.
export async function getMe(): Promise<Me> {
  return getAuthMe()
}
