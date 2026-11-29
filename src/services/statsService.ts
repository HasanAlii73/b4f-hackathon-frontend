import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { mockApi } from '@/services/mock'
import type { CorridorStats } from '@/types/domain'

// GET /stats/corridor — any authenticated role (contract 5.8)
export async function getCorridorStats(): Promise<CorridorStats> {
  if (USE_MOCK) return mockApi.stats.corridor()
  const response = await http.get<CorridorStats>('/stats/corridor')
  return response.data
}
