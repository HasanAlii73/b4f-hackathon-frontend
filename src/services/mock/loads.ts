import { AppError } from '@/lib/errors'
import { COLLECTION_KEYS, CITY_BY_ID, delay, newId, nowIso, writeCollection } from './db'
import {
  findStoredLoad,
  readLoads,
  readRequests,
  readTrips,
  requireCity,
  requireRole,
  toLoad,
  toTrip,
  tripMatchesLoad,
  viewer,
  type StoredLoad,
} from './shared'
import type { CreateLoadPayload, Load, LoadsQuery, Match } from '@/types/domain'

// POST /loads (shipper) — validation per contract 5.5
export async function create(payload: CreateLoadPayload): Promise<Load> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])

  const productType = payload.productType.trim()
  if (productType.length < 2 || productType.length > 50) {
    throw new AppError('نوع المنتج يجب أن يكون بين حرفين و50 حرفًا', undefined, 400)
  }
  if (!Number.isInteger(payload.weightKg) || payload.weightKg < 1 || payload.weightKg > 40000) {
    throw new AppError('الوزن يجب أن يكون عددًا صحيحًا بين 1 و40000 كغ', undefined, 400)
  }
  requireCity(payload.pickupCityId)
  requireCity(payload.dropoffCityId)
  if (payload.pickupCityId === payload.dropoffCityId) {
    throw new AppError('مدينة الاستلام يجب أن تختلف عن مدينة التسليم', undefined, 400)
  }
  if (Number.isNaN(Date.parse(payload.readyTime))) {
    throw new AppError('وقت الجاهزية غير صالح', undefined, 400)
  }
  if (payload.notes !== undefined && payload.notes.length > 300) {
    throw new AppError('الملاحظات يجب ألا تتجاوز 300 حرف', undefined, 400)
  }

  const timestamp = nowIso()
  const load: StoredLoad = {
    id: newId(),
    status: 'open',
    ownerId: view.id,
    productType,
    weightKg: payload.weightKg,
    pickupCityId: payload.pickupCityId,
    pickupCityName: CITY_BY_ID.get(payload.pickupCityId)?.name ?? '',
    dropoffCityId: payload.dropoffCityId,
    dropoffCityName: CITY_BY_ID.get(payload.dropoffCityId)?.name ?? '',
    readyTime: new Date(payload.readyTime).toISOString(),
    notes: payload.notes?.trim() ? payload.notes.trim() : null,
    activeRequestId: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  writeCollection(COLLECTION_KEYS.loads, [...readLoads(), load])
  return toLoad(load)
}

// GET /loads/mine (shipper), newest first
export async function mine(query: LoadsQuery = {}): Promise<Load[]> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])
  return readLoads()
    .filter((load) => load.ownerId === view.id && (!query.status || load.status === query.status))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map(toLoad)
}

// GET /loads/:id (owning shipper only)
export async function get(id: string): Promise<Load> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])
  const load = findStoredLoad(readLoads(), id)
  if (load.ownerId !== view.id) {
    throw new AppError('هذه الحمولة لا تخصك', 'LOAD_NOT_YOURS', 403)
  }
  return toLoad(load)
}

// POST /loads/:id/cancel (shipper who owns it)
export async function cancel(id: string): Promise<Load> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])
  const loads = readLoads()
  const load = findStoredLoad(loads, id)
  if (load.ownerId !== view.id) {
    throw new AppError('هذه الحمولة لا تخصك', 'LOAD_NOT_YOURS', 403)
  }
  if (load.status !== 'open') {
    throw new AppError('لا يمكن إلغاء الحمولة في حالتها الحالية', 'INVALID_STATUS_TRANSITION', 409)
  }
  if (load.activeRequestId !== null) {
    throw new AppError('لا يمكن إلغاء حمولة لها طلب نشط', 'LOAD_HAS_ACTIVE_REQUEST', 409)
  }

  load.status = 'cancelled'
  load.updatedAt = nowIso()
  writeCollection(COLLECTION_KEYS.loads, loads)
  return toLoad(load)
}

// GET /loads/:id/matches (owning shipper) — contract 3.2, sorted by
// totalPrice asc then pickup expectedTime asc
export async function matches(id: string): Promise<Match[]> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])
  const load = findStoredLoad(readLoads(), id)
  if (load.ownerId !== view.id) {
    throw new AppError('هذه الحمولة لا تخصك', 'LOAD_NOT_YOURS', 403)
  }
  if (load.status !== 'open') {
    throw new AppError('هذه الحمولة لم تعد متاحة', 'LOAD_NOT_OPEN', 409)
  }

  const trips = readTrips()
  const requests = readRequests()
  const results: Match[] = []
  for (const trip of trips) {
    const match = tripMatchesLoad(trip, load, requests)
    if (!match) continue
    const publicTrip = toTrip(trip, requests)
    results.push({
      trip: { ...publicTrip, driver: { ...publicTrip.driver, phone: null } },
      pickupStop: match.pickupStop,
      dropoffStop: match.dropoffStop,
      remainingCapacityKg: match.remainingCapacityKg,
      pricePerKg: trip.pricePerKg,
      totalPrice: trip.pricePerKg * load.weightKg,
      isReturnTrip: trip.returnOfTripId !== null,
    })
  }
  return results.sort(
    (a, b) =>
      a.totalPrice - b.totalPrice ||
      Date.parse(a.pickupStop.expectedTime) - Date.parse(b.pickupStop.expectedTime),
  )
}
