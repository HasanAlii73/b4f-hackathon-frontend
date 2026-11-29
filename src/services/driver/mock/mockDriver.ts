import { TRUCK_TYPES } from '@/types'
import type {
  City,
  CreateTripPayload,
  CreateTruckPayload,
  Segment,
  Stop,
  Trip,
  TripStatus,
  Truck,
  UpdateTripStatusPayload,
  UserSummary,
} from '@/types'
import { DriverApiError } from '../errors'

type StoredTruck = Truck & { ownerId: string }
type StoredTrip = Omit<Trip, 'segments'>
type Store = { cities: City[]; trucks: StoredTruck[]; trips: StoredTrip[] }
type MockAuthUser = { id: string; name: string }

const STORAGE_KEY = 'mock_driver_v1'
const USERS_KEY = 'mock_users'
const TOKEN_KEY = 'auth_token'
const TOKEN_PREFIX = 'mock-token-'
const LATENCY_MS = 600

const SEED_CITIES: City[] = [
  { id: 'city-latakia', name: 'اللاذقية', nameEn: 'Latakia', corridorOrder: 0 },
  { id: 'city-jableh', name: 'جبلة', nameEn: 'Jableh', corridorOrder: 1 },
  { id: 'city-baniyas', name: 'بانياس', nameEn: 'Baniyas', corridorOrder: 2 },
  { id: 'city-tartus', name: 'طرطوس', nameEn: 'Tartus', corridorOrder: 3 },
  { id: 'city-homs', name: 'حمص', nameEn: 'Homs', corridorOrder: 4 },
  { id: 'city-damascus', name: 'دمشق', nameEn: 'Damascus', corridorOrder: 5 },
]
const CITY_BY_ID = new Map(SEED_CITIES.map((city) => [city.id, city]))

const delay = (ms = LATENCY_MS) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const now = () => new Date().toISOString()

function seedStop(order: number, cityId: string, expectedTime: string): Stop {
  const city = CITY_BY_ID.get(cityId)
  if (!city) throw new Error(`Unknown city: ${cityId}`)
  return { id: `stop-${cityId}-${order}`, order, cityId, cityName: city.name, expectedTime }
}
function driverSummary(user: MockAuthUser): UserSummary {
  return { id: user.id, name: user.name, phone: null, ratingAvg: null, ratingCount: 0 }
}
function publicTruck(truck: StoredTruck): Truck {
  return { id: truck.id, type: truck.type, capacityKg: truck.capacityKg, plateNumber: truck.plateNumber }
}
function seedStore(user: MockAuthUser): Store {
  const driver = driverSummary(user)
  const trucks: StoredTruck[] = [
    { id: 'truck-1', ownerId: user.id, type: 'covered', capacityKg: 3000, plateNumber: 'اللاذقية 123456' },
    { id: 'truck-2', ownerId: user.id, type: 'open', capacityKg: 2000, plateNumber: 'طرطوس 654321' },
  ]
  const trips: StoredTrip[] = [
    {
      id: 'trip-1', status: 'scheduled', driver, truck: publicTruck(trucks[0]), capacityKg: 3000, pricePerKg: 140,
      stops: [
        seedStop(0, 'city-latakia', '2026-12-01T06:00:00.000Z'),
        seedStop(1, 'city-jableh', '2026-12-01T08:00:00.000Z'),
        seedStop(2, 'city-tartus', '2026-12-01T10:00:00.000Z'),
        seedStop(3, 'city-homs', '2026-12-01T13:00:00.000Z'),
        seedStop(4, 'city-damascus', '2026-12-01T16:00:00.000Z'),
      ],
      originCityId: 'city-latakia', destinationCityId: 'city-damascus', departureTime: '2026-12-01T06:00:00.000Z',
      returnOfTripId: null, createdAt: '2026-11-30T18:00:00.000Z', updatedAt: '2026-11-30T18:00:00.000Z',
    },
    {
      id: 'trip-2', status: 'scheduled', driver, truck: publicTruck(trucks[1]), capacityKg: 2000, pricePerKg: 165,
      stops: [
        seedStop(0, 'city-tartus', '2026-12-01T08:00:00.000Z'),
        seedStop(1, 'city-homs', '2026-12-01T11:00:00.000Z'),
        seedStop(2, 'city-damascus', '2026-12-01T14:00:00.000Z'),
      ],
      originCityId: 'city-tartus', destinationCityId: 'city-damascus', departureTime: '2026-12-01T08:00:00.000Z',
      returnOfTripId: null, createdAt: '2026-11-30T18:30:00.000Z', updatedAt: '2026-11-30T18:30:00.000Z',
    },
  ]
  return { cities: SEED_CITIES.map((city) => ({ ...city })), trucks, trips }
}
function requireUser(): MockAuthUser {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const id = token?.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null
    const users = JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as { id: string; name: string }[]
    const user = id ? users.find((candidate) => candidate.id === id) : undefined
    if (!user) throw new Error('no user')
    return { id: user.id, name: user.name }
  } catch {
    throw new DriverApiError('انتهت الجلسة، سجّل الدخول مجددًا', { status: 401 })
  }
}
function readStore(user: MockAuthUser): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Store
      if (Array.isArray(parsed.cities) && Array.isArray(parsed.trucks) && Array.isArray(parsed.trips)) return parsed
    }
  } catch { /* fallback */ }
  const seeded = seedStore(user)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}
function writeStore(store: Store) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)) } catch { /* ignore */ }
}
function mutate<T>(user: MockAuthUser, fn: (store: Store) => T): T {
  const store = readStore(user)
  const result = fn(store)
  writeStore(store)
  return result
}
function findCity(store: Store, cityId: string) {
  const city = store.cities.find((candidate) => candidate.id === cityId)
  if (!city) throw new DriverApiError('المدينة غير موجودة', { status: 404 })
  return city
}
function findTruck(store: Store, truckId: string) {
  const truck = store.trucks.find((candidate) => candidate.id === truckId)
  if (!truck) throw new DriverApiError('الشاحنة غير موجودة', { code: 'TRUCK_NOT_FOUND', status: 404 })
  return truck
}
function findTrip(store: Store, tripId: string) {
  const trip = store.trips.find((candidate) => candidate.id === tripId)
  if (!trip) throw new DriverApiError('الرحلة غير موجودة', { status: 404 })
  return trip
}
function computeSegments(trip: StoredTrip): Segment[] {
  return trip.stops.slice(0, -1).map((stop, index) => ({
    fromOrder: index,
    toOrder: index + 1,
    fromCityName: stop.cityName,
    toCityName: trip.stops[index + 1].cityName,
    usedKg: 0,
    remainingKg: trip.capacityKg,
  }))
}
function toTrip(trip: StoredTrip): Trip {
  const first = trip.stops[0]
  const last = trip.stops[trip.stops.length - 1]
  return {
    ...trip,
    stops: trip.stops.map((stop) => ({ ...stop })),
    segments: computeSegments(trip),
    departureTime: first?.expectedTime ?? trip.departureTime,
    originCityId: first?.cityId ?? trip.originCityId,
    destinationCityId: last?.cityId ?? trip.destinationCityId,
  }
}
function assertOwner(trip: StoredTrip, user: MockAuthUser) {
  if (trip.driver.id !== user.id) throw new DriverApiError('هذه الرحلة لا تخصك', { code: 'FORBIDDEN', status: 403 })
}

export async function getCities(): Promise<City[]> {
  await delay(120)
  return readStore(requireUser()).cities.slice().sort((a, b) => a.corridorOrder - b.corridorOrder)
}
export async function getMyTrucks(): Promise<Truck[]> {
  await delay()
  const user = requireUser()
  return readStore(user).trucks.filter((truck) => truck.ownerId === user.id).map(publicTruck)
}
export async function createTruck(payload: CreateTruckPayload): Promise<Truck> {
  await delay()
  const user = requireUser()
  if (!TRUCK_TYPES.includes(payload.type)) throw new DriverApiError('نوع الشاحنة غير صالح', { status: 400 })
  if (!Number.isInteger(payload.capacityKg) || payload.capacityKg < 100 || payload.capacityKg > 40000) {
    throw new DriverApiError('السعة يجب أن تكون بين 100 و40000 كغ', { status: 400 })
  }
  if (!payload.plateNumber.trim()) throw new DriverApiError('رقم اللوحة مطلوب', { status: 400 })
  return mutate(user, (store) => {
    const truck: StoredTruck = { id: `truck-${Date.now()}`, ownerId: user.id, type: payload.type, capacityKg: payload.capacityKg, plateNumber: payload.plateNumber.trim() }
    store.trucks.push(truck)
    return publicTruck(truck)
  })
}
export async function getMyTrips(status?: TripStatus): Promise<Trip[]> {
  await delay()
  const user = requireUser()
  return readStore(user).trips.filter((trip) => trip.driver.id === user.id && (!status || trip.status === status)).map(toTrip)
    .sort((a, b) => Date.parse(a.departureTime) - Date.parse(b.departureTime))
}
export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    if (payload.stops.length < 2 || payload.stops.length > 10) throw new DriverApiError('يجب إضافة من محطتين إلى 10 محطات', { status: 400 })
    if (!Number.isInteger(payload.pricePerKg) || payload.pricePerKg < 1) throw new DriverApiError('سعر الكيلو غير صالح', { status: 400 })
    const truck = findTruck(store, payload.truckId)
    if (truck.ownerId !== user.id) throw new DriverApiError('هذه الشاحنة لا تخصك', { code: 'TRUCK_NOT_YOURS', status: 403 })
    const cityIds = new Set<string>()
    let previous = Number.NEGATIVE_INFINITY
    const stops = payload.stops.map((stop, index) => {
      const city = findCity(store, stop.cityId)
      if (cityIds.has(stop.cityId)) throw new DriverApiError('لا يمكن تكرار المدينة في الرحلة', { status: 400 })
      cityIds.add(stop.cityId)
      const time = Date.parse(stop.expectedTime)
      if (Number.isNaN(time) || time <= previous) throw new DriverApiError('أوقات المحطات يجب أن تكون متزايدة', { status: 400 })
      if (index === 0 && time <= Date.now()) throw new DriverApiError('أول محطة يجب أن تكون في المستقبل', { status: 400 })
      previous = time
      return { id: `stop-${stop.cityId}-${index}-${Date.now()}`, order: index, cityId: stop.cityId, cityName: city.name, expectedTime: new Date(stop.expectedTime).toISOString() }
    })
    if (payload.returnOfTripId) {
      const original = findTrip(store, payload.returnOfTripId)
      const last = original.stops[original.stops.length - 1]
      if (!(original.driver.id === user.id && stops[0].cityId === last.cityId && Date.parse(stops[0].expectedTime) > Date.parse(last.expectedTime))) {
        throw new DriverApiError('رحلة العودة غير صالحة', { code: 'INVALID_RETURN_TRIP', status: 409 })
      }
    }
    const trip: StoredTrip = {
      id: `trip-${Date.now()}`, status: 'scheduled', driver: driverSummary(user), truck: publicTruck(truck), capacityKg: truck.capacityKg,
      pricePerKg: payload.pricePerKg, stops, originCityId: stops[0].cityId, destinationCityId: stops[stops.length - 1].cityId,
      departureTime: stops[0].expectedTime, returnOfTripId: payload.returnOfTripId ?? null, createdAt: now(), updatedAt: now(),
    }
    store.trips.push(trip)
    return toTrip(trip)
  })
}
export async function getTrip(tripId: string): Promise<Trip> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  const trip = findTrip(store, tripId)
  assertOwner(trip, user)
  return toTrip(trip)
}
export async function updateTripStatus(tripId: string, payload: UpdateTripStatusPayload): Promise<Trip> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    const trip = findTrip(store, tripId)
    assertOwner(trip, user)
    const allowed = (trip.status === 'scheduled' && (payload.status === 'in_progress' || payload.status === 'cancelled')) || (trip.status === 'in_progress' && payload.status === 'completed')
    if (!allowed) throw new DriverApiError('تغيير الحالة غير مسموح', { code: 'INVALID_STATUS_TRANSITION', status: 409 })
    trip.status = payload.status
    trip.updatedAt = now()
    return toTrip(trip)
  })
}
