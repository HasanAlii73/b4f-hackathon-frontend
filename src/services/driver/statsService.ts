import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { toDriverApiError } from '@/services/driver/errors'
import * as mockDriver from '@/services/driver/mock/mockDriver'
import type { CorridorStats } from '@/services/driver/types'

export async function getCorridorStats(): Promise<CorridorStats> {
  if (USE_MOCK) return mockDriver.getCorridorStats()
  try {
    const response = await http.get<CorridorStats>('/stats/corridor')
    return response.data
  } catch (error) {
    throw toDriverApiError(error)
  }
}
