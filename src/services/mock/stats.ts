import { delay } from './db'
import { corridorStats, readRequests, readTrips, viewer } from './shared'
import type { CorridorStats } from '@/types/domain'

// GET /stats/corridor — any authenticated role
export async function corridor(): Promise<CorridorStats> {
  await delay()
  viewer()
  return corridorStats(readTrips(), readRequests())
}
