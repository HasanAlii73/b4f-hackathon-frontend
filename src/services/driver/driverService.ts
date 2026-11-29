import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { toDriverApiError } from '@/services/driver/errors'
import * as mockDriver from '@/services/driver/mock/mockDriver'
import type {
  City,
  CreateTripPayload,
  CreateTruckPayload,
  DeliverRequestPayload,
  IncomingRequestsParams,
  Request,
  Trip,
  TripStatus,
  Truck,
  UpdateRequestStatusPayload,
  UpdateTripStatusPayload,
} from '@/services/driver/types'

async function call<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (error) {
    throw toDriverApiError(error)
  }
}

export async function getCities(): Promise<City[]> {
  if (USE_MOCK) return mockDriver.getCities()
  return call(async () => (await http.get<City[]>('/cities')).data)
}

export async function getMyTrucks(): Promise<Truck[]> {
  if (USE_MOCK) return mockDriver.getMyTrucks()
  return call(async () => (await http.get<Truck[]>('/trucks/mine')).data)
}

export async function createTruck(payload: CreateTruckPayload): Promise<Truck> {
  if (USE_MOCK) return mockDriver.createTruck(payload)
  return call(async () => (await http.post<Truck>('/trucks', payload)).data)
}

export async function getMyTrips(status?: TripStatus): Promise<Trip[]> {
  if (USE_MOCK) return mockDriver.getMyTrips(status)
  return call(
    async () => (await http.get<Trip[]>('/trips/mine', { params: status ? { status } : {} })).data,
  )
}

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  if (USE_MOCK) return mockDriver.createTrip(payload)
  return call(async () => (await http.post<Trip>('/trips', payload)).data)
}

export async function getTrip(tripId: string): Promise<Trip> {
  if (USE_MOCK) return mockDriver.getTrip(tripId)
  return call(async () => (await http.get<Trip>(`/trips/${tripId}`)).data)
}

export async function updateTripStatus(
  tripId: string,
  payload: UpdateTripStatusPayload,
): Promise<Trip> {
  if (USE_MOCK) return mockDriver.updateTripStatus(tripId, payload)
  return call(async () => (await http.patch<Trip>(`/trips/${tripId}/status`, payload)).data)
}

export async function getIncomingRequests(params?: IncomingRequestsParams): Promise<Request[]> {
  if (USE_MOCK) return mockDriver.getIncomingRequests(params)
  const query: Record<string, string> = {}
  if (params?.status) query.status = params.status
  if (params?.tripId) query.tripId = params.tripId
  return call(async () => (await http.get<Request[]>('/requests/incoming', { params: query })).data)
}

export async function getRequest(requestId: string): Promise<Request> {
  if (USE_MOCK) return mockDriver.getRequest(requestId)
  return call(async () => (await http.get<Request>(`/requests/${requestId}`)).data)
}

export async function updateRequestStatus(
  requestId: string,
  payload: UpdateRequestStatusPayload,
): Promise<Request> {
  if (USE_MOCK) return mockDriver.updateRequestStatus(requestId, payload)
  return call(async () => (await http.patch<Request>(`/requests/${requestId}`, payload)).data)
}

export async function deliverRequest(
  requestId: string,
  payload: DeliverRequestPayload,
): Promise<Request> {
  if (USE_MOCK) return mockDriver.deliverRequest(requestId, payload)
  return call(
    async () => (await http.post<Request>(`/requests/${requestId}/deliver`, payload)).data,
  )
}
