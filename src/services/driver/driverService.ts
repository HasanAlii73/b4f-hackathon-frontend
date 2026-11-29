import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { toDriverApiError } from '@/services/driver/errors'
import * as mockDriver from '@/services/driver/mock/mockDriver'
import type {
  City,
  CreateTripPayload,
  CreateTruckPayload,
  Trip,
  TripsQuery,
  Truck,
  UpdateTripStatusPayload,
} from '@/types'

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

export async function getMyTrips(query?: TripsQuery): Promise<Trip[]> {
  if (USE_MOCK) return mockDriver.getMyTrips(query?.status)
  return call(async () => (await http.get<Trip[]>('/trips/mine', { params: query ?? {} })).data)
}

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  if (USE_MOCK) return mockDriver.createTrip(payload)
  return call(async () => (await http.post<Trip>('/trips', payload)).data)
}

export async function getTrip(tripId: string): Promise<Trip> {
  if (USE_MOCK) return mockDriver.getTrip(tripId)
  return call(async () => (await http.get<Trip>(`/trips/${tripId}`)).data)
}

export async function updateTripStatus(tripId: string, payload: UpdateTripStatusPayload): Promise<Trip> {
  if (USE_MOCK) return mockDriver.updateTripStatus(tripId, payload)
  return call(async () => (await http.patch<Trip>(`/trips/${tripId}/status`, payload)).data)
}
