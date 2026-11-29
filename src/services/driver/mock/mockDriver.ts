import { DriverApiError } from '../errors'
import type {
  City,
  CorridorStats,
  CreateTripPayload,
  CreateTruckPayload,
  DeliverRequestPayload,
  IncomingRequestsParams,
  Request,
  Segment,
  Stop,
  Trip,
  TripStatus,
  Truck,
  TruckType,
  UpdateRequestStatusPayload,
  UpdateTripStatusPayload,
  UserSummary,
} from '../types'

// TODO: swap for shared src/services/mock once Hasan merges
type StoredTruck = Truck & { ownerId: string }
type StoredTrip = Omit<Trip, 'segments'>

type Store = {
  cities: City[]
  trucks: StoredTruck[]
  trips: StoredTrip[]
  requests: Request[]
  deliverAttempts: Record<string, { count: number; firstAttemptAt: string }>
}

type MockAuthUser = { id: string; name: string }

const STORAGE_KEY = 'mock_driver_v1'
const USERS_KEY = 'mock_users'
const TOKEN_KEY = 'auth_token'
const TOKEN_PREFIX = 'mock-token-'
const LATENCY_MS = 600
const BASELINE_COST_PER_KG = 250
const MAX_DELIVER_ATTEMPTS = 5
const DELIVER_WINDOW_MS = 15 * 60 * 1000

const SEED_CITIES: City[] = [
  { id: 'city-latakia', name: 'اللاذقية', nameEn: 'Latakia', corridorOrder: 0 },
  { id: 'city-jableh', name: 'جبلة', nameEn: 'Jableh', corridorOrder: 1 },
  { id: 'city-baniyas', name: 'بانياس', nameEn: 'Baniyas', corridorOrder: 2 },
  { id: 'city-tartus', name: 'طرطوس', nameEn: 'Tartus', corridorOrder: 3 },
  { id: 'city-homs', name: 'حمص', nameEn: 'Homs', corridorOrder: 4 },
  { id: 'city-damascus', name: 'دمشق', nameEn: 'Damascus', corridorOrder: 5 },
]

const CITY_BY_ID = new Map(SEED_CITIES.map((city) => [city.id, city]))

function delay(ms = LATENCY_MS) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function now() {
  return new Date().toISOString()
}

function seedStop(order: number, cityId: string, expectedTime: string): Stop {
  const city = CITY_BY_ID.get(cityId)
  if (!city) throw new Error(`Unknown city: ${cityId}`)
  return { id: `stop-${cityId}-${order}`, order, cityId, cityName: city.name, expectedTime }
}

function driverSummary(user: MockAuthUser): UserSummary {
  return { id: user.id, name: user.name, phone: null, ratingAvg: null, ratingCount: 0 }
}

function shipper(id: string, name: string, phone: string): UserSummary {
  return { id, name, phone, ratingAvg: null, ratingCount: 0 }
}

function seedStore(user: MockAuthUser): Store {
  const driver = driverSummary(user)
  const shipper1 = shipper('user-shipper-1', 'أم أحمد', '+963933111222')
  const shipper2 = shipper('user-shipper-2', 'أبو محمد', '+963944444444')

  const trucks: StoredTruck[] = [
    {
      id: 'truck-1',
      ownerId: user.id,
      type: 'covered',
      capacityKg: 3000,
      plateNumber: 'اللاذقية 123456',
    },
    {
      id: 'truck-2',
      ownerId: user.id,
      type: 'open',
      capacityKg: 2000,
      plateNumber: 'طرطوس 654321',
    },
    {
      id: 'truck-3',
      ownerId: user.id,
      type: 'refrigerated',
      capacityKg: 1200,
      plateNumber: 'حمص 777777',
    },
  ]

  const publicTruck = (truck: StoredTruck): Truck => ({
    id: truck.id,
    type: truck.type,
    capacityKg: truck.capacityKg,
    plateNumber: truck.plateNumber,
  })

  const trips: StoredTrip[] = [
    {
      id: 'trip-1',
      status: 'scheduled',
      driver,
      truck: publicTruck(trucks[0]),
      capacityKg: 3000,
      pricePerKg: 140,
      stops: [
        seedStop(0, 'city-latakia', '2026-12-01T06:00:00.000Z'),
        seedStop(1, 'city-jableh', '2026-12-01T07:30:00.000Z'),
        seedStop(2, 'city-baniyas', '2026-12-01T09:00:00.000Z'),
        seedStop(3, 'city-tartus', '2026-12-01T10:30:00.000Z'),
        seedStop(4, 'city-homs', '2026-12-01T13:00:00.000Z'),
        seedStop(5, 'city-damascus', '2026-12-01T16:00:00.000Z'),
      ],
      originCityId: 'city-latakia',
      destinationCityId: 'city-damascus',
      departureTime: '2026-12-01T06:00:00.000Z',
      returnOfTripId: null,
      createdAt: '2026-11-30T18:00:00.000Z',
      updatedAt: '2026-11-30T18:00:00.000Z',
    },
    {
      id: 'trip-2',
      status: 'scheduled',
      driver,
      truck: publicTruck(trucks[1]),
      capacityKg: 2000,
      pricePerKg: 165,
      stops: [
        seedStop(0, 'city-tartus', '2026-12-01T08:00:00.000Z'),
        seedStop(1, 'city-homs', '2026-12-01T11:00:00.000Z'),
        seedStop(2, 'city-damascus', '2026-12-01T14:00:00.000Z'),
      ],
      originCityId: 'city-tartus',
      destinationCityId: 'city-damascus',
      departureTime: '2026-12-01T08:00:00.000Z',
      returnOfTripId: null,
      createdAt: '2026-11-30T18:30:00.000Z',
      updatedAt: '2026-11-30T18:30:00.000Z',
    },
    {
      id: 'trip-3',
      status: 'in_progress',
      driver,
      truck: publicTruck(trucks[2]),
      capacityKg: 1200,
      pricePerKg: 185,
      stops: [
        seedStop(0, 'city-damascus', '2026-12-01T18:00:00.000Z'),
        seedStop(1, 'city-homs', '2026-12-01T21:00:00.000Z'),
        seedStop(2, 'city-tartus', '2026-12-01T23:30:00.000Z'),
        seedStop(3, 'city-latakia', '2026-12-02T02:00:00.000Z'),
      ],
      originCityId: 'city-damascus',
      destinationCityId: 'city-latakia',
      departureTime: '2026-12-01T18:00:00.000Z',
      returnOfTripId: 'trip-1',
      createdAt: '2026-11-30T19:00:00.000Z',
      updatedAt: '2026-12-01T18:05:00.000Z',
    },
    {
      id: 'trip-4',
      status: 'completed',
      driver,
      truck: publicTruck(trucks[1]),
      capacityKg: 2000,
      pricePerKg: 150,
      stops: [
        seedStop(0, 'city-latakia', '2026-11-28T06:00:00.000Z'),
        seedStop(1, 'city-jableh', '2026-11-28T08:00:00.000Z'),
        seedStop(2, 'city-tartus', '2026-11-28T10:00:00.000Z'),
        seedStop(3, 'city-damascus', '2026-11-28T13:00:00.000Z'),
      ],
      originCityId: 'city-latakia',
      destinationCityId: 'city-damascus',
      departureTime: '2026-11-28T06:00:00.000Z',
      returnOfTripId: null,
      createdAt: '2026-11-27T18:00:00.000Z',
      updatedAt: '2026-11-28T13:30:00.000Z',
    },
  ]

  const trip1 = trips[0]
  const trip3 = trips[2]
  const trip4 = trips[3]

  const requests: Request[] = [
    {
      id: 'request-1',
      status: 'pending',
      loadId: 'load-1',
      tripId: trip1.id,
      productType: 'طماطم',
      weightKg: 800,
      pickupStop: { ...trip1.stops[1] },
      dropoffStop: { ...trip1.stops[3] },
      pricePerKg: trip1.pricePerKg,
      totalPrice: trip1.pricePerKg * 800,
      driver,
      shipper: shipper1,
      deliveryCode: null,
      acceptedAt: null,
      deliveredAt: null,
      myRating: null,
      createdAt: '2026-11-30T19:05:00.000Z',
      updatedAt: '2026-11-30T19:05:00.000Z',
    },
    {
      id: 'request-2',
      status: 'accepted',
      loadId: 'load-2',
      tripId: trip1.id,
      productType: 'بصل',
      weightKg: 500,
      pickupStop: { ...trip1.stops[4] },
      dropoffStop: { ...trip1.stops[5] },
      pricePerKg: trip1.pricePerKg,
      totalPrice: trip1.pricePerKg * 500,
      driver,
      shipper: shipper2,
      deliveryCode: '482913',
      acceptedAt: '2026-11-30T19:10:00.000Z',
      deliveredAt: null,
      myRating: null,
      createdAt: '2026-11-30T19:08:00.000Z',
      updatedAt: '2026-11-30T19:10:00.000Z',
    },
    {
      id: 'request-3',
      status: 'delivered',
      loadId: 'load-3',
      tripId: trip3.id,
      productType: 'حمضيات',
      weightKg: 300,
      pickupStop: { ...trip3.stops[0] },
      dropoffStop: { ...trip3.stops[1] },
      pricePerKg: trip3.pricePerKg,
      totalPrice: trip3.pricePerKg * 300,
      driver,
      shipper: shipper1,
      deliveryCode: '731204',
      acceptedAt: '2026-11-30T19:20:00.000Z',
      deliveredAt: '2026-12-01T21:30:00.000Z',
      myRating: null,
      createdAt: '2026-11-30T19:15:00.000Z',
      updatedAt: '2026-12-01T21:30:00.000Z',
    },
    {
      id: 'request-4',
      status: 'delivered',
      loadId: 'load-4',
      tripId: trip4.id,
      productType: 'بطاطا',
      weightKg: 1000,
      pickupStop: { ...trip4.stops[0] },
      dropoffStop: { ...trip4.stops[3] },
      pricePerKg: trip4.pricePerKg,
      totalPrice: trip4.pricePerKg * 1000,
      driver,
      shipper: shipper2,
      deliveryCode: '220144',
      acceptedAt: '2026-11-27T19:00:00.000Z',
      deliveredAt: '2026-11-28T13:20:00.000Z',
      myRating: null,
      createdAt: '2026-11-27T18:30:00.000Z',
      updatedAt: '2026-11-28T13:20:00.000Z',
    },
  ]

  return {
    cities: SEED_CITIES.map((city) => ({ ...city })),
    trucks,
    trips,
    requests,
    deliverAttempts: {},
  }
}

function requireUser(): MockAuthUser {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const id = token?.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null
    if (!id) throw new Error('no token')
    const raw = localStorage.getItem(USERS_KEY)
    const users = raw ? (JSON.parse(raw) as { id: string; name: string }[]) : []
    const user = users.find((candidate) => candidate.id === id)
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
      if (
        Array.isArray(parsed.cities) &&
        Array.isArray(parsed.trucks) &&
        Array.isArray(parsed.trips) &&
        Array.isArray(parsed.requests)
      ) {
        parsed.deliverAttempts = parsed.deliverAttempts ?? {}
        return parsed
      }
    }
  } catch {
    // corrupted or unavailable storage
  }
  const seeded = seedStore(user)
  writeStore(seeded)
  return seeded
}

function writeStore(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // storage unavailable
  }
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
  if (!truck)
    throw new DriverApiError('الشاحنة غير موجودة', { code: 'TRUCK_NOT_FOUND', status: 404 })
  return truck
}

function findTrip(store: Store, tripId: string) {
  const trip = store.trips.find((candidate) => candidate.id === tripId)
  if (!trip) throw new DriverApiError('الرحلة غير موجودة', { status: 404 })
  return trip
}

function findRequest(store: Store, requestId: string) {
  const request = store.requests.find((candidate) => candidate.id === requestId)
  if (!request) throw new DriverApiError('الطلب غير موجود', { status: 404 })
  return request
}

function computeSegments(trip: StoredTrip, requests: Request[]): Segment[] {
  return trip.stops.slice(0, -1).map((stop, index) => {
    const toOrder = index + 1
    const usedKg = requests
      .filter(
        (request) =>
          request.tripId === trip.id &&
          (request.status === 'accepted' || request.status === 'delivered') &&
          request.pickupStop.order <= index &&
          request.dropoffStop.order >= toOrder,
      )
      .reduce((total, request) => total + request.weightKg, 0)

    return {
      fromOrder: index,
      toOrder,
      fromCityName: stop.cityName,
      toCityName: trip.stops[toOrder].cityName,
      usedKg,
      remainingKg: Math.max(0, trip.capacityKg - usedKg),
    }
  })
}

function toTrip(trip: StoredTrip, requests: Request[]): Trip {
  const first = trip.stops[0]
  const last = trip.stops[trip.stops.length - 1]
  return {
    ...trip,
    stops: trip.stops.map((stop) => ({ ...stop })),
    segments: computeSegments(trip, requests),
    departureTime: first?.expectedTime ?? trip.departureTime,
    originCityId: first?.cityId ?? trip.originCityId,
    destinationCityId: last?.cityId ?? trip.destinationCityId,
  }
}

function assertTripOwner(trip: StoredTrip, user: MockAuthUser) {
  if (trip.driver.id !== user.id) {
    throw new DriverApiError('هذه الرحلة لا تخصك', { code: 'FORBIDDEN', status: 403 })
  }
}

function toDriverRequest(request: Request): Request {
  const canSeeContact = request.status === 'accepted' || request.status === 'delivered'
  return {
    ...request,
    driver: { ...request.driver, phone: null },
    shipper: {
      ...request.shipper,
      phone: canSeeContact ? request.shipper.phone : null,
    },
    deliveryCode: null,
    myRating: null,
  }
}

function remainingForRequest(trip: StoredTrip, requests: Request[], request: Request) {
  const pickupOrder = request.pickupStop.order
  const dropoffOrder = request.dropoffStop.order
  if (pickupOrder >= dropoffOrder) return null
  const segments = computeSegments(trip, requests)
  let remaining = Number.POSITIVE_INFINITY
  for (let index = pickupOrder; index < dropoffOrder; index += 1) {
    const segment = segments.find(
      (candidate) => candidate.fromOrder === index && candidate.toOrder === index + 1,
    )
    if (!segment) return null
    remaining = Math.min(remaining, segment.remainingKg)
  }
  return remaining
}

function assertAcceptCapacity(store: Store, trip: StoredTrip, request: Request) {
  const remaining = remainingForRequest(trip, store.requests, request)
  if (remaining === null || remaining < request.weightKg) {
    throw new DriverApiError('السعة لم تعد كافية', { code: 'CAPACITY_EXCEEDED', status: 409 })
  }
}

function generateDeliveryCode(requests: Request[]) {
  const used = new Set(requests.map((request) => request.deliveryCode).filter(Boolean))
  let code: string
  do {
    code = String(Math.floor(100000 + Math.random() * 900000))
  } while (used.has(code))
  return code
}

function toPublicTruck(truck: StoredTruck): Truck {
  return {
    id: truck.id,
    type: truck.type,
    capacityKg: truck.capacityKg,
    plateNumber: truck.plateNumber,
  }
}

export async function getCities(): Promise<City[]> {
  await delay(120)
  return readStore(requireUser())
    .cities.slice()
    .sort((a, b) => a.corridorOrder - b.corridorOrder)
}

export async function getMyTrucks(): Promise<Truck[]> {
  await delay()
  const user = requireUser()
  return readStore(user)
    .trucks.filter((truck) => truck.ownerId === user.id)
    .map(toPublicTruck)
}

export async function createTruck(payload: CreateTruckPayload): Promise<Truck> {
  await delay()
  const user = requireUser()
  const validTypes: TruckType[] = ['open', 'covered', 'refrigerated']
  if (!validTypes.includes(payload.type))
    throw new DriverApiError('نوع الشاحنة غير صالح', { status: 400 })
  if (
    !Number.isInteger(payload.capacityKg) ||
    payload.capacityKg < 100 ||
    payload.capacityKg > 40000
  ) {
    throw new DriverApiError('السعة يجب أن تكون بين 100 و40000 كغ', { status: 400 })
  }
  if (!payload.plateNumber.trim()) throw new DriverApiError('رقم اللوحة مطلوب', { status: 400 })

  return mutate(user, (store) => {
    const truck: StoredTruck = {
      id: `truck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ownerId: user.id,
      type: payload.type,
      capacityKg: payload.capacityKg,
      plateNumber: payload.plateNumber.trim(),
    }
    store.trucks.push(truck)
    return toPublicTruck(truck)
  })
}

export async function getMyTrips(status?: TripStatus): Promise<Trip[]> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  return store.trips
    .filter((trip) => trip.driver.id === user.id && (!status || trip.status === status))
    .map((trip) => toTrip(trip, store.requests))
    .sort((a, b) => Date.parse(a.departureTime) - Date.parse(b.departureTime))
}

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    if (payload.stops.length < 2 || payload.stops.length > 10) {
      throw new DriverApiError('يجب إضافة من محطتين إلى 10 محطات', { status: 400 })
    }
    if (!Number.isInteger(payload.pricePerKg) || payload.pricePerKg < 1) {
      throw new DriverApiError('سعر الكيلو غير صالح', { status: 400 })
    }

    const truck = findTruck(store, payload.truckId)
    if (truck.ownerId !== user.id) {
      throw new DriverApiError('هذه الشاحنة لا تخصك', { code: 'TRUCK_NOT_YOURS', status: 403 })
    }

    const cityIds = new Set<string>()
    let previousTime = Number.NEGATIVE_INFINITY
    const stops = payload.stops.map((stop, index) => {
      const city = findCity(store, stop.cityId)
      if (cityIds.has(stop.cityId))
        throw new DriverApiError('لا يمكن تكرار المدينة في الرحلة', { status: 400 })
      cityIds.add(stop.cityId)
      const time = Date.parse(stop.expectedTime)
      if (Number.isNaN(time) || time <= previousTime) {
        throw new DriverApiError('أوقات المحطات يجب أن تكون متزايدة', { status: 400 })
      }
      if (index === 0 && time <= Date.now()) {
        throw new DriverApiError('أول محطة يجب أن تكون في المستقبل', { status: 400 })
      }
      previousTime = time
      return {
        id: `stop-${stop.cityId}-${index}-${Date.now()}`,
        order: index,
        cityId: stop.cityId,
        cityName: city.name,
        expectedTime: new Date(stop.expectedTime).toISOString(),
      }
    })

    if (payload.returnOfTripId) {
      const original = findTrip(store, payload.returnOfTripId)
      const originalLast = original.stops[original.stops.length - 1]
      const valid =
        original.driver.id === user.id &&
        stops[0].cityId === originalLast.cityId &&
        Date.parse(stops[0].expectedTime) > Date.parse(originalLast.expectedTime)
      if (!valid) {
        throw new DriverApiError('رحلة العودة غير صالحة', {
          code: 'INVALID_RETURN_TRIP',
          status: 409,
        })
      }
    }

    const trip: StoredTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      status: 'scheduled',
      driver: driverSummary(user),
      truck: toPublicTruck(truck),
      capacityKg: truck.capacityKg,
      pricePerKg: payload.pricePerKg,
      stops,
      originCityId: stops[0].cityId,
      destinationCityId: stops[stops.length - 1].cityId,
      departureTime: stops[0].expectedTime,
      returnOfTripId: payload.returnOfTripId ?? null,
      createdAt: now(),
      updatedAt: now(),
    }
    store.trips.push(trip)
    return toTrip(trip, store.requests)
  })
}

export async function getTrip(tripId: string): Promise<Trip> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  const trip = findTrip(store, tripId)
  assertTripOwner(trip, user)
  return toTrip(trip, store.requests)
}

export async function updateTripStatus(
  tripId: string,
  payload: UpdateTripStatusPayload,
): Promise<Trip> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    const trip = findTrip(store, tripId)
    assertTripOwner(trip, user)

    const allowed =
      (trip.status === 'scheduled' &&
        (payload.status === 'in_progress' || payload.status === 'cancelled')) ||
      (trip.status === 'in_progress' && payload.status === 'completed')
    if (!allowed) {
      throw new DriverApiError('تغيير الحالة غير مسموح', {
        code: 'INVALID_STATUS_TRANSITION',
        status: 409,
      })
    }

    if (payload.status === 'cancelled') {
      const hasAccepted = store.requests.some(
        (request) => request.tripId === trip.id && request.status === 'accepted',
      )
      if (hasAccepted) {
        throw new DriverApiError('لا يمكن إلغاء رحلة عليها طلبات مقبولة', {
          code: 'TRIP_HAS_ACCEPTED_REQUESTS',
          status: 409,
        })
      }
      for (const request of store.requests) {
        if (request.tripId === trip.id && request.status === 'pending') {
          request.status = 'rejected'
          request.updatedAt = now()
        }
      }
    }

    trip.status = payload.status
    trip.updatedAt = now()
    return toTrip(trip, store.requests)
  })
}

export async function getIncomingRequests(params?: IncomingRequestsParams): Promise<Request[]> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  return store.requests
    .filter((request) => {
      const trip = store.trips.find((candidate) => candidate.id === request.tripId)
      return (
        trip?.driver.id === user.id &&
        (!params?.status || request.status === params.status) &&
        (!params?.tripId || request.tripId === params.tripId)
      )
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map(toDriverRequest)
}

export async function getRequest(requestId: string): Promise<Request> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  const request = findRequest(store, requestId)
  const trip = findTrip(store, request.tripId)
  assertTripOwner(trip, user)
  return toDriverRequest(request)
}

export async function updateRequestStatus(
  requestId: string,
  payload: UpdateRequestStatusPayload,
): Promise<Request> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    const request = findRequest(store, requestId)
    const trip = findTrip(store, request.tripId)
    assertTripOwner(trip, user)
    if (request.status !== 'pending') {
      throw new DriverApiError('لا يمكن تغيير حالة هذا الطلب', {
        code: 'INVALID_STATUS_TRANSITION',
        status: 409,
      })
    }

    if (payload.status === 'accepted') {
      assertAcceptCapacity(store, trip, request)
      request.status = 'accepted'
      request.deliveryCode = generateDeliveryCode(store.requests)
      request.acceptedAt = now()
    } else {
      request.status = 'rejected'
    }
    request.updatedAt = now()
    return toDriverRequest(request)
  })
}

export async function deliverRequest(
  requestId: string,
  payload: DeliverRequestPayload,
): Promise<Request> {
  await delay()
  const user = requireUser()
  return mutate(user, (store) => {
    const request = findRequest(store, requestId)
    const trip = findTrip(store, request.tripId)
    assertTripOwner(trip, user)
    if (request.status !== 'accepted') {
      throw new DriverApiError('لا يمكن تسليم هذا الطلب', {
        code: 'INVALID_STATUS_TRANSITION',
        status: 409,
      })
    }

    const nowMs = Date.now()
    const attempt = store.deliverAttempts[requestId]
    const attemptActive = attempt && nowMs - Date.parse(attempt.firstAttemptAt) < DELIVER_WINDOW_MS
    if (attemptActive && attempt.count >= MAX_DELIVER_ATTEMPTS) {
      throw new DriverApiError('محاولات كثيرة، حاول مرة أخرى بعد 15 دقيقة', {
        code: 'TOO_MANY_ATTEMPTS',
        status: 429,
      })
    }

    if (request.deliveryCode !== payload.deliveryCode.trim()) {
      if (attemptActive) {
        attempt.count += 1
      } else {
        store.deliverAttempts[requestId] = {
          count: 1,
          firstAttemptAt: new Date(nowMs).toISOString(),
        }
      }
      throw new DriverApiError('رمز التسليم غير صحيح', {
        code: 'INVALID_DELIVERY_CODE',
        status: 400,
      })
    }

    request.status = 'delivered'
    request.deliveredAt = now()
    request.updatedAt = now()
    delete store.deliverAttempts[requestId]
    return toDriverRequest(request)
  })
}

export async function getCorridorStats(): Promise<CorridorStats> {
  await delay()
  const user = requireUser()
  const store = readStore(user)
  const deliveredRequests = store.requests.filter((request) => request.status === 'delivered')
  const deliveredKg = deliveredRequests.reduce((total, request) => total + request.weightKg, 0)
  const sharedCostTotal = deliveredRequests.reduce(
    (total, request) => total + request.totalPrice,
    0,
  )
  const platformAvgCostPerKg = deliveredKg > 0 ? sharedCostTotal / deliveredKg : 0
  const savingsPercent =
    BASELINE_COST_PER_KG > 0
      ? Math.round(((BASELINE_COST_PER_KG - platformAvgCostPerKg) / BASELINE_COST_PER_KG) * 100)
      : 0

  const occupancyPercents = store.trips
    .filter((trip) => trip.status === 'completed' || trip.status === 'in_progress')
    .flatMap((trip) =>
      computeSegments(trip, store.requests).map((segment) =>
        trip.capacityKg > 0 ? (segment.usedKg / trip.capacityKg) * 100 : 0,
      ),
    )
  const avgOccupancyPercent =
    occupancyPercents.length > 0
      ? Math.round(
          occupancyPercents.reduce((total, value) => total + value, 0) / occupancyPercents.length,
        )
      : 0

  const returnTripsWithLoad = store.trips.filter(
    (trip) =>
      trip.returnOfTripId !== null &&
      store.requests.some(
        (request) => request.tripId === trip.id && request.status === 'delivered',
      ),
  ).length

  return {
    baselineCostPerKg: BASELINE_COST_PER_KG,
    platformAvgCostPerKg: Math.round(platformAvgCostPerKg),
    savingsPercent,
    avgOccupancyPercent,
    deliveredRequests: deliveredRequests.length,
    deliveredKg,
    returnTripsWithLoad,
  }
}
