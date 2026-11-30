import { USE_MOCK } from '@/lib/constants'
import { http, postIdempotent } from '@/services/http'
import { mockApi } from '@/services/mock'
import type {
  City,
  CreateLoadPayload,
  CreateRatingPayload,
  CreateRequestPayload,
  Load,
  LoadsQuery,
  Match,
  MyRequestsQuery,
  RatingResponse,
  Request,
  Trip,
} from '@/types/domain'

// GET /cities is public (contract 5.2)
export async function getCities(): Promise<City[]> {
  if (USE_MOCK) return mockApi.cities.list()
  const response = await http.get<City[]>('/cities')
  return response.data
}

// GET /loads/mine (shipper)
export async function getMyLoads(query?: LoadsQuery): Promise<Load[]> {
  if (USE_MOCK) return mockApi.loads.mine(query ?? {})
  const response = await http.get<Load[]>('/loads/mine', { params: query ?? {} })
  return response.data
}

// GET /loads/:id (owning shipper)
export async function getLoad(id: string): Promise<Load> {
  if (USE_MOCK) return mockApi.loads.get(id)
  const response = await http.get<Load>(`/loads/${id}`)
  return response.data
}

// POST /loads/:id/cancel (shipper who owns it)
export async function cancelLoad(id: string): Promise<Load> {
  if (USE_MOCK) return mockApi.loads.cancel(id)
  const response = await http.post<Load>(`/loads/${id}/cancel`)
  return response.data
}

// GET /loads/:id/matches (owning shipper)
export async function getMatches(loadId: string): Promise<Match[]> {
  if (USE_MOCK) return mockApi.loads.matches(loadId)
  const response = await http.get<Match[]>(`/loads/${loadId}/matches`)
  return response.data
}

// POST /loads (shipper) — contract 5.5
export async function createLoad(payload: CreateLoadPayload): Promise<Load> {
  if (USE_MOCK) return mockApi.loads.create(payload)
  return postIdempotent<Load>('/loads', payload)
}

// POST /requests (shipper)
export async function createRequest(payload: CreateRequestPayload): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.create(payload)
  return postIdempotent<Request>('/requests', payload)
}

// GET /requests/mine (shipper)
export async function getMyRequests(query?: MyRequestsQuery): Promise<Request[]> {
  if (USE_MOCK) return mockApi.requests.mine(query ?? {})
  const response = await http.get<Request[]>('/requests/mine', { params: query ?? {} })
  return response.data
}

// GET /requests/:id
export async function getRequest(id: string): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.get(id)
  const response = await http.get<Request>(`/requests/${id}`)
  return response.data
}

// POST /requests/:id/rating (shipper)
export async function rateRequest(
  id: string,
  payload: CreateRatingPayload,
): Promise<RatingResponse> {
  if (USE_MOCK) return mockApi.requests.rate(id, payload)
  const response = await http.post<RatingResponse>(`/requests/${id}/rating`, payload)
  return response.data
}

// GET /trips/:id (driver who owns it, or any shipper)
export async function getTrip(id: string): Promise<Trip> {
  if (USE_MOCK) return mockApi.trips.get(id)
  const response = await http.get<Trip>(`/trips/${id}`)
  return response.data
}

// POST /requests/:id/cancel (shipper who owns it)
export async function cancelRequest(id: string): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.cancel(id)
  const response = await http.post<Request>(`/requests/${id}/cancel`)
  return response.data
}

// POST /requests/:id/rating (shipper rates the driver)
export async function rateRequest(
  id: string,
  payload: CreateRatingPayload,
): Promise<RatingResponse> {
  if (USE_MOCK) return mockApi.requests.rate(id, payload)
  const response = await http.post<RatingResponse>(`/requests/${id}/rating`, payload)
  return response.data
}
