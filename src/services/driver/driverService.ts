import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { mockApi } from '@/services/mock'
import type {
  City,
  CreateRatingPayload,
  CreateTripPayload,
  CreateTruckPayload,
  DeliverPayload,
  IncomingRequestsQuery,
  RatingResponse,
  Request,
  Trip,
  TripStatus,
  Truck,
  UpdateRequestPayload,
  UpdateTripStatusPayload,
} from '@/types/domain'

// GET /cities is public (contract 5.2)
export async function getCities(): Promise<City[]> {
  if (USE_MOCK) return mockApi.cities.list()
  const response = await http.get<City[]>('/cities')
  return response.data
}

// GET /trucks/mine (driver)
export async function getMyTrucks(): Promise<Truck[]> {
  if (USE_MOCK) return mockApi.trucks.mine()
  const response = await http.get<Truck[]>('/trucks/mine')
  return response.data
}

// POST /trucks (driver)
export async function createTruck(payload: CreateTruckPayload): Promise<Truck> {
  if (USE_MOCK) return mockApi.trucks.create(payload)
  const response = await http.post<Truck>('/trucks', payload)
  return response.data
}

// GET /trips/mine (driver)
export async function getMyTrips(status?: TripStatus): Promise<Trip[]> {
  if (USE_MOCK) return mockApi.trips.mine(status ? { status } : {})
  const response = await http.get<Trip[]>('/trips/mine', {
    params: status ? { status } : {},
  })
  return response.data
}

// POST /trips (driver)
export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  if (USE_MOCK) return mockApi.trips.create(payload)
  const response = await http.post<Trip>('/trips', payload)
  return response.data
}

// GET /trips/:id
export async function getTrip(tripId: string): Promise<Trip> {
  if (USE_MOCK) return mockApi.trips.get(tripId)
  const response = await http.get<Trip>(`/trips/${tripId}`)
  return response.data
}

// PATCH /trips/:id/status (driver who owns it)
export async function updateTripStatus(
  tripId: string,
  payload: UpdateTripStatusPayload,
): Promise<Trip> {
  if (USE_MOCK) return mockApi.trips.updateStatus(tripId, payload)
  const response = await http.patch<Trip>(`/trips/${tripId}/status`, payload)
  return response.data
}

// GET /requests/incoming (driver)
export async function getIncomingRequests(params?: IncomingRequestsQuery): Promise<Request[]> {
  if (USE_MOCK) return mockApi.requests.incoming(params ?? {})
  const response = await http.get<Request[]>('/requests/incoming', { params: params ?? {} })
  return response.data
}

// GET /requests/:id
export async function getRequest(requestId: string): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.get(requestId)
  const response = await http.get<Request>(`/requests/${requestId}`)
  return response.data
}

// POST /requests/:id/rating (driver)
export async function rateRequest(
  requestId: string,
  payload: CreateRatingPayload,
): Promise<RatingResponse> {
  if (USE_MOCK) return mockApi.requests.rate(requestId, payload)
  const response = await http.post<RatingResponse>(`/requests/${requestId}/rating`, payload)
  return response.data
}

// POST /requests/:id/cancel (driver on the trip)
export async function cancelRequest(requestId: string): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.cancel(requestId)
  const response = await http.post<Request>(`/requests/${requestId}/cancel`)
  return response.data
}

// PATCH /requests/:id — accept or reject (driver)
export async function updateRequestStatus(
  requestId: string,
  payload: UpdateRequestPayload,
): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.respond(requestId, payload)
  const response = await http.patch<Request>(`/requests/${requestId}`, payload)
  return response.data
}

// POST /requests/:id/deliver (driver)
export async function deliverRequest(requestId: string, payload: DeliverPayload): Promise<Request> {
  if (USE_MOCK) return mockApi.requests.deliver(requestId, payload)
  const response = await http.post<Request>(`/requests/${requestId}/deliver`, payload)
  return response.data
}
