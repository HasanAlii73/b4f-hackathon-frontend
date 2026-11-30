import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { me as getAuthMe } from '@/services/authService'
import { getCorridorStats as getSharedCorridorStats } from '@/services/statsService'
import { mockApi } from '@/services/mock'
import type { AdminOverview, CorridorStats, Me } from '@/types/domain'

export async function getOverview(): Promise<AdminOverview> {
  if (USE_MOCK) return mockApi.admin.overview()
  const response = await http.get<AdminOverview>('/admin/overview')
  return response.data
}

export type AdminCorridorStats = CorridorStats

// Reuses the existing corridor stats service (GET /stats/corridor) — not duplicated.
export async function getCorridorStats(): Promise<AdminCorridorStats> {
  return getSharedCorridorStats()
}

// Reuses authService.me (GET /auth/me) — mock handled by mockAuth.
export async function getMe(): Promise<Me> {
  return getAuthMe()
}
