import { AppError } from '@/lib/errors'
import { CITY_BY_ID, COLLECTION_KEYS, delay, newId, nowIso, writeCollection } from './db'
import {
  findStoredTrip,
  readLoads,
  readRequests,
  readTrips,
  requireRole,
  toTrip,
  viewer,
  type StoredTrip,
} from './shared'
import { findOwnedTruck } from './trucks'
import type {
  CreateTripPayload,
  Id,
  Trip,
  TripStatus,
  TripsQuery,
  UpdateTripStatusPayload,
} from '@/types/domain'

// POST /trips (driver)
export async function create(payload: CreateTripPayload): Promise<Trip> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])

  const truck = findOwnedTruck(payload.truckId, view.id)

  if (!Number.isInteger(payload.pricePerKg) || payload.pricePerKg < 1) {
    throw new AppError('سعر الكيلو غير صالح', undefined, 400)
  }
  if (payload.stops.length < 2 || payload.stops.length > 10) {
    throw new AppError('يجب أن تتكون الرحلة من محطتين إلى 10 محطات', undefined, 400)
  }

  const cityIds = new Set<string>()
  let previousTime = Number.NEGATIVE_INFINITY
  const stops = payload.stops.map((stop, index) => {
    const city = CITY_BY_ID.get(stop.cityId)
    if (!city) throw new AppError('المدينة غير موجودة', undefined, 400)
    if (cityIds.has(stop.cityId)) {
      throw new AppError('لا يمكن تكرار المدينة في الرحلة', undefined, 400)
    }
    cityIds.add(stop.cityId)
    const time = Date.parse(stop.expectedTime)
    if (Number.isNaN(time) || time <= previousTime) {
      throw new AppError('أوقات المحطات يجب أن تكون متزايدة', undefined, 400)
    }
    if (index === 0 && time <= Date.now()) {
      throw new AppError('أول محطة يجب أن تكون في المستقبل', undefined, 400)
    }
    previousTime = time
    return {
      id: newId(),
      order: index,
      cityId: stop.cityId,
      cityName: city.name,
      expectedTime: new Date(stop.expectedTime).toISOString(),
    }
  })

  const timestamp = nowIso()
  const trip: StoredTrip = {
    id: newId(),
    status: 'scheduled',
    driverId: view.id,
    truck: {
      id: truck.id,
      type: truck.type,
      capacityKg: truck.capacityKg,
      plateNumber: truck.plateNumber,
    },
    capacityKg: truck.capacityKg,
    pricePerKg: payload.pricePerKg,
    stops,
    originCityId: stops[0].cityId,
    destinationCityId: stops[stops.length - 1].cityId,
    departureTime: stops[0].expectedTime,
    returnOfTripId: payload.returnOfTripId ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  if (payload.returnOfTripId) {
    const trips = readTrips()
    const original = trips.find((candidate) => candidate.id === payload.returnOfTripId)
    const valid =
      original &&
      original.driverId === view.id &&
      stops[0].cityId === original.stops[original.stops.length - 1].cityId &&
      Date.parse(stops[0].expectedTime) >=
        Date.parse(original.stops[original.stops.length - 1].expectedTime)
    if (!valid) {
      throw new AppError(
        'رحلة العودة يجب أن تبدأ من مدينة وصول الرحلة الأصلية وبعد انتهائها',
        'INVALID_RETURN_TRIP',
        409,
      )
    }
  }

  writeCollection(COLLECTION_KEYS.trips, [...readTrips(), trip])
  return toTrip(trip, readRequests())
}

// GET /trips/mine (driver), sorted by departureTime ascending
export async function mine(query: TripsQuery = {}): Promise<Trip[]> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  const trips = readTrips()
  return trips
    .filter((trip) => trip.driverId === view.id && (!query.status || trip.status === query.status))
    .sort((a, b) => Date.parse(a.departureTime) - Date.parse(b.departureTime))
    .map((trip) => toTrip(trip, readRequests()))
}

// GET /trips/:id — owning driver or any shipper
export async function get(id: string): Promise<Trip> {
  await delay()
  const view = viewer()
  const trip = findStoredTrip(readTrips(), id)
  const allowed = (view.role === 'driver' && trip.driverId === view.id) || view.role === 'shipper'
  if (!allowed) throw new AppError('ليس لديك صلاحية لعرض هذه الرحلة', undefined, 403)
  return toTrip(trip, readRequests())
}

const ALLOWED_TRANSITIONS: Record<TripStatus, TripStatus[]> = {
  scheduled: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
}

// PATCH /trips/:id/status (driver who owns it)
export async function updateStatus(id: string, payload: UpdateTripStatusPayload): Promise<Trip> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  const trips = readTrips()
  const requests = readRequests()
  const loads = readLoads()
  const trip = findStoredTrip(trips, id)
  if (trip.driverId !== view.id) {
    throw new AppError('هذه الرحلة لا تخصك', undefined, 403)
  }
  if (!ALLOWED_TRANSITIONS[trip.status].includes(payload.status)) {
    throw new AppError(
      'لا يمكن تنفيذ هذا الإجراء في الحالة الحالية',
      'INVALID_STATUS_TRANSITION',
      409,
    )
  }

  const hasAccepted = requests.some(
    (request) => request.tripId === trip.id && request.status === 'accepted',
  )
  if (payload.status === 'cancelled' && hasAccepted) {
    throw new AppError('لا يمكن إلغاء رحلة فيها طلبات مقبولة', 'TRIP_HAS_ACCEPTED_REQUESTS', 409)
  }
  if (payload.status === 'completed' && hasAccepted) {
    throw new AppError(
      'يجب تسليم الطلبات المقبولة أو إلغاؤها أولًا',
      'TRIP_HAS_UNDELIVERED_REQUESTS',
      409,
    )
  }

  if (payload.status === 'cancelled' || payload.status === 'completed') {
    const timestamp = nowIso()
    const rejectedIds = new Set<Id>()
    for (const request of requests) {
      if (request.tripId === trip.id && request.status === 'pending') {
        request.status = 'rejected'
        request.updatedAt = timestamp
        rejectedIds.add(request.id)
      }
    }
    writeCollection(COLLECTION_KEYS.requests, requests)
    for (const load of loads) {
      if (load.activeRequestId && rejectedIds.has(load.activeRequestId)) {
        load.status = 'open'
        load.activeRequestId = null
        load.updatedAt = timestamp
      }
    }
    writeCollection(COLLECTION_KEYS.loads, loads)
  }

  trip.status = payload.status
  trip.updatedAt = nowIso()
  writeCollection(COLLECTION_KEYS.trips, trips)
  return toTrip(trip, requests)
}
