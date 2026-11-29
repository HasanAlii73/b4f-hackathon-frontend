import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { mockApi } from '@/services/mock'
import type { City, CreateLoadPayload, Load } from '@/types/domain'

// GET /cities is public (contract 5.2)
export async function getCities(): Promise<City[]> {
  if (USE_MOCK) return mockApi.cities.list()
  const response = await http.get<City[]>('/cities')
  return response.data
}

// POST /loads (shipper) — contract 5.5
export async function createLoad(payload: CreateLoadPayload): Promise<Load> {
  if (USE_MOCK) return mockApi.loads.create(payload)
  const response = await http.post<Load>('/loads', payload)
  return response.data
}
