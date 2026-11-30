import { AppError } from '@/lib/errors'
import { BASELINE_COST_PER_KG } from '@/lib/constants'
import type {
  City,
  CorridorStats,
  Id,
  IsoDate,
  Load,
  Request,
  RequestStatus,
  Segment,
  Stop,
  Trip,
  TripStatus,
  Truck,
  UserRole,
  UserSummary,
} from '@/types/domain'
import { CITY_BY_ID, COLLECTION_KEYS, CITIES, readCollection } from './db'
import { readMockUsers, requireMockUser, type MockUser } from './mockAuth'

// Stored shapes: entities keep owner/driver ids; public summaries are resolved
// on read so ratings and privacy rules stay fresh.

export type StoredTruck = Truck & { ownerId: Id; createdAt: IsoDate }

export type StoredTrip = {
  id: Id
  status: TripStatus
  driverId: Id
  truck: Truck
  capacityKg: number
  pricePerKg: number
  stops: Stop[]
  originCityId: Id
  destinationCityId: Id
  departureTime: IsoDate
  returnOfTripId: Id | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

export type StoredLoad = Omit<Load, 'owner'> & { ownerId: Id }

export type StoredRequest = Omit<Request, 'driver' | 'shipper' | 'myRating' | 'otherRating'> & {
  shipperId: Id
  driverId: Id
}

export type StoredRating = {
  id: Id
  requestId: Id
  raterId: Id
  ratedUserId: Id
  score: number
  comment: string | null
  createdAt: IsoDate
}

export type DeliveryAttempts = Record<Id, IsoDate[]>

export type Viewer = { id: Id; role: UserRole }

export function viewer(): Viewer {
  const user = requireMockUser()
  return { id: user.id, role: user.role }
}

export function requireRole(role: UserRole, allowed: UserRole[]) {
  if (!allowed.includes(role)) {
    throw new AppError(
      allowed.includes('driver')
        ? 'هذا الإجراء متاح للسائقين فقط'
        : 'هذا الإجراء متاح للشاحنين فقط',
      undefined,
      403,
    )
  }
}

export function findUser(id: Id): MockUser {
  const user = readMockUsers().find((candidate) => candidate.id === id)
  if (!user) throw new AppError('المستخدم غير موجود', undefined, 404)
  return user
}

export function toUserSummary(user: MockUser, { hidePhone = false } = {}): UserSummary {
  return {
    id: user.id,
    name: user.name,
    phone: hidePhone ? null : user.phone,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
  }
}

// ---- collections ----

export function readTrucks() {
  return readCollection<StoredTruck>(COLLECTION_KEYS.trucks, seedTrucks)
}
export function readTrips() {
  return readCollection<StoredTrip>(COLLECTION_KEYS.trips, seedTrips)
}
export function readLoads() {
  return readCollection<StoredLoad>(COLLECTION_KEYS.loads, seedLoads)
}
export function readRequests() {
  return readCollection<StoredRequest>(COLLECTION_KEYS.requests, seedRequests)
}
export function readRatings() {
  return readCollection<StoredRating>(COLLECTION_KEYS.ratings, seedRatings)
}
// delivery-code attempts are stored as a map requestId -> timestamps, not an array
export function readAttemptMap(): DeliveryAttempts {
  try {
    const raw = localStorage.getItem(COLLECTION_KEYS.attempts)
    if (raw) {
      const parsed = JSON.parse(raw) as DeliveryAttempts
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
    }
  } catch {
    // fall through
  }
  return {}
}

export function writeAttemptMap(attempts: DeliveryAttempts) {
  try {
    localStorage.setItem(COLLECTION_KEYS.attempts, JSON.stringify(attempts))
  } catch {
    // storage unavailable
  }
}

// ---- capacity (contract 3.1) ----

// a request from stop i to stop j occupies segments i..j-1; only accepted and
// delivered requests reserve capacity — pending ones do not
export function segmentUsedKg(trip: StoredTrip, requests: StoredRequest[], segmentIndex: number) {
  return requests
    .filter(
      (request) =>
        request.tripId === trip.id &&
        (request.status === 'accepted' || request.status === 'delivered') &&
        request.pickupStop.order <= segmentIndex &&
        request.dropoffStop.order >= segmentIndex + 1,
    )
    .reduce((total, request) => total + request.weightKg, 0)
}

export function computeSegments(trip: StoredTrip, requests: StoredRequest[]): Segment[] {
  return trip.stops.slice(0, -1).map((stop, index) => {
    const usedKg = segmentUsedKg(trip, requests, index)
    return {
      fromOrder: index,
      toOrder: index + 1,
      fromCityName: stop.cityName,
      toCityName: trip.stops[index + 1].cityName,
      usedKg,
      remainingKg: Math.max(0, trip.capacityKg - usedKg),
    }
  })
}

// remaining capacity for a pickup->dropoff pair = min remainingKg over the
// segments it occupies (contract 3.1); null when the orders are invalid
export function remainingForPair(
  trip: StoredTrip,
  requests: StoredRequest[],
  pickupOrder: number,
  dropoffOrder: number,
) {
  if (pickupOrder >= dropoffOrder) return null
  const segments = computeSegments(trip, requests)
  let remaining = Number.POSITIVE_INFINITY
  for (let index = pickupOrder; index < dropoffOrder; index += 1) {
    const segment = segments[index]
    if (!segment) return null
    remaining = Math.min(remaining, segment.remainingKg)
  }
  return remaining
}

// ---- matching (contract 3.2) ----

export function findTripStops(trip: StoredTrip, pickupCityId: Id, dropoffCityId: Id) {
  const pickupStop = trip.stops.find((stop) => stop.cityId === pickupCityId)
  const dropoffStop = trip.stops.find((stop) => stop.cityId === dropoffCityId)
  if (!pickupStop || !dropoffStop || pickupStop.order >= dropoffStop.order) return null
  return { pickupStop, dropoffStop }
}

export function tripMatchesLoad(
  trip: StoredTrip,
  load: StoredLoad,
  requests: StoredRequest[],
): { pickupStop: Stop; dropoffStop: Stop; remainingCapacityKg: number } | null {
  if (trip.status !== 'scheduled') return null
  const stops = findTripStops(trip, load.pickupCityId, load.dropoffCityId)
  if (!stops) return null
  if (Date.parse(stops.pickupStop.expectedTime) < Date.parse(load.readyTime)) return null
  if (trip.driverId === load.ownerId) return null
  const remaining = remainingForPair(
    trip,
    requests,
    stops.pickupStop.order,
    stops.dropoffStop.order,
  )
  if (remaining === null || remaining < load.weightKg) return null
  return { ...stops, remainingCapacityKg: remaining }
}

// ---- public shapes ----

export function toTrip(trip: StoredTrip, requests: StoredRequest[]): Trip {
  return {
    id: trip.id,
    status: trip.status,
    driver: { ...toUserSummary(findUser(trip.driverId)), phone: null },
    truck: { ...trip.truck },
    capacityKg: trip.capacityKg,
    pricePerKg: trip.pricePerKg,
    stops: trip.stops.map((stop) => ({ ...stop })),
    segments: computeSegments(trip, requests),
    originCityId: trip.originCityId,
    destinationCityId: trip.destinationCityId,
    departureTime: trip.departureTime,
    returnOfTripId: trip.returnOfTripId,
    createdAt: trip.createdAt,
    updatedAt: trip.updatedAt,
  }
}

export function toLoad(load: StoredLoad): Load {
  return {
    ...load,
    owner: { ...toUserSummary(findUser(load.ownerId)), phone: null },
  }
}

// contract 3.4 privacy, applied to EVERY Request returned to a viewer:
// shipper sees driver.phone and deliveryCode only per status; driver never sees
// the delivery code; hidden fields are present with value null.
export function toViewerRequest(request: StoredRequest, view: Viewer): Request {
  const ratings = readRatings()
  const myRating = ratings.find(
    (rating) => rating.requestId === request.id && rating.raterId === view.id,
  )
  const otherPartyId =
    view.id === request.driverId
      ? request.shipperId
      : view.id === request.shipperId
        ? request.driverId
        : null
  const otherRating = otherPartyId
    ? ratings.find((rating) => rating.requestId === request.id && rating.raterId === otherPartyId)
    : undefined
  const revealContact = request.status === 'accepted' || request.status === 'delivered'
  const driver = toUserSummary(findUser(request.driverId))
  const shipper = toUserSummary(findUser(request.shipperId))

  if (view.role === 'driver') {
    return {
      ...request,
      driver,
      shipper: { ...shipper, phone: revealContact ? shipper.phone : null },
      deliveryCode: null,
      myRating: myRating ? { score: myRating.score, comment: myRating.comment } : null,
      otherRating: otherRating ? { score: otherRating.score, comment: otherRating.comment } : null,
    }
  }

  // shipper (and any other viewer) sees the shipper side as-is
  return {
    ...request,
    driver: { ...driver, phone: revealContact ? driver.phone : null },
    shipper,
    deliveryCode: request.status === 'accepted' ? request.deliveryCode : null,
    myRating: myRating ? { score: myRating.score, comment: myRating.comment } : null,
    otherRating: otherRating ? { score: otherRating.score, comment: otherRating.comment } : null,
  }
}

export function findStoredRequest(requests: StoredRequest[], id: Id) {
  const request = requests.find((candidate) => candidate.id === id)
  if (!request) throw new AppError('الطلب غير موجود', undefined, 404)
  return request
}

export function findStoredTrip(trips: StoredTrip[], id: Id) {
  const trip = trips.find((candidate) => candidate.id === id)
  if (!trip) throw new AppError('الرحلة غير موجودة', 'TRIP_NOT_FOUND', 404)
  return trip
}

export function findStoredLoad(loads: StoredLoad[], id: Id) {
  const load = loads.find((candidate) => candidate.id === id)
  if (!load) throw new AppError('الحمولة غير موجودة', 'LOAD_NOT_FOUND', 404)
  return load
}

export function assertRequestParty(request: StoredRequest, trips: StoredTrip[], view: Viewer) {
  const trip = trips.find((candidate) => candidate.id === request.tripId)
  const isShipper = request.shipperId === view.id
  const isDriver = trip?.driverId === view.id
  if (!isShipper && !isDriver) {
    throw new AppError('ليس لديك صلاحية لعرض هذا الطلب', undefined, 403)
  }
}

export function activeRequestOnLoad(requests: StoredRequest[], load: StoredLoad) {
  if (!load.activeRequestId) return null
  const request = requests.find((candidate) => candidate.id === load.activeRequestId)
  return request && (request.status === 'pending' || request.status === 'accepted') ? request : null
}

export function generateDeliveryCode() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function sortByCreatedDesc<T extends { createdAt: IsoDate }>(items: T[]) {
  return [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function cityName(cityId: Id): string {
  return CITY_BY_ID.get(cityId)?.name ?? ''
}

export function requireCity(cityId: Id): City {
  const city = CITY_BY_ID.get(cityId)
  if (!city) throw new AppError('المدينة غير موجودة', undefined, 400)
  return city
}

// ---- stats (contract 5.8) ----

export function corridorStats(trips: StoredTrip[], requests: StoredRequest[]): CorridorStats {
  const delivered = requests.filter((request) => request.status === 'delivered')
  const deliveredKg = delivered.reduce((total, request) => total + request.weightKg, 0)
  const costTotal = delivered.reduce((total, request) => total + request.totalPrice, 0)
  const platformAvgCostPerKg = deliveredKg > 0 ? Math.round(costTotal / deliveredKg) : null
  const savingsPercent =
    deliveredKg > 0 && BASELINE_COST_PER_KG > 0 && platformAvgCostPerKg !== null
      ? Math.round(((BASELINE_COST_PER_KG - platformAvgCostPerKg) / BASELINE_COST_PER_KG) * 100)
      : null

  const occupancyRatios = trips
    .filter((trip) => trip.status === 'completed' || trip.status === 'in_progress')
    .flatMap((trip) =>
      computeSegments(trip, requests).map((segment) =>
        trip.capacityKg > 0 ? segment.usedKg / trip.capacityKg : 0,
      ),
    )
  const avgOccupancyPercent =
    occupancyRatios.length > 0
      ? Math.round(
          (occupancyRatios.reduce((total, ratio) => total + ratio, 0) / occupancyRatios.length) *
            100,
        )
      : null

  const returnTripsWithLoad = trips.filter(
    (trip) =>
      trip.returnOfTripId !== null &&
      requests.some((request) => request.tripId === trip.id && request.status === 'delivered'),
  ).length

  return {
    baselineCostPerKg: BASELINE_COST_PER_KG,
    platformAvgCostPerKg,
    savingsPercent,
    avgOccupancyPercent,
    deliveredRequests: delivered.length,
    deliveredKg,
    returnTripsWithLoad,
  }
}

// ---- seed data ----
// Everything is built relative to now so the demo always looks fresh.

const HOUR = 3_600_000
const DAY = 24 * HOUR

function iso(offsetMs: number) {
  return new Date(Date.now() + offsetMs).toISOString()
}

function seedId(prefix: string, n: number): Id {
  return `${prefix}${String(n).padStart(20, '0')}`
}

// demo users come from mockAuth: shipper1 ..001, driver1 ..002, driver2 ..003,
// shipper2 ..004, admin ..005
export const SEED_IDS = {
  shipper1: '65f100000000000000000001',
  driver1: '65f100000000000000000002',
  driver2: '65f100000000000000000003',
  shipper2: '65f100000000000000000004',
} as const

const [LAT, JAB, BAN, TAR, HOM, DAM] = CITIES.map((city) => city.id)

function seedStop(tripTag: string, order: number, cityId: Id, expectedTime: IsoDate): Stop {
  return {
    id: seedId('65f41', Number(tripTag) * 100 + order),
    order,
    cityId,
    cityName: cityName(cityId),
    expectedTime,
  }
}

function seedTrucks(): StoredTruck[] {
  const base = iso(-2 * DAY)
  return [
    {
      id: seedId('65f30', 1),
      ownerId: SEED_IDS.driver1,
      type: 'covered',
      capacityKg: 3000,
      plateNumber: 'اللاذقية 123456',
      createdAt: base,
    },
    {
      id: seedId('65f30', 2),
      ownerId: SEED_IDS.driver1,
      type: 'open',
      capacityKg: 2000,
      plateNumber: 'طرطوس 654321',
      createdAt: base,
    },
    {
      id: seedId('65f30', 3),
      ownerId: SEED_IDS.driver2,
      type: 'refrigerated',
      capacityKg: 1200,
      plateNumber: 'حمص 777777',
      createdAt: base,
    },
    {
      id: seedId('65f30', 4),
      ownerId: SEED_IDS.driver2,
      type: 'covered',
      capacityKg: 2500,
      plateNumber: 'دمشق 445566',
      createdAt: base,
    },
  ]
}

// trip ids are fixed so requests and the return-trip link can reference them
export const SEED_TRIP_IDS = {
  corridor: seedId('65f40', 1), // Latakia -> Damascus, tomorrow 06:00
  returnTrip: seedId('65f40', 2), // Damascus -> Latakia, day after, return of corridor
  short: seedId('65f40', 3), // Tartus -> Homs -> Damascus, tomorrow
  completed: seedId('65f40', 4), // Latakia -> Damascus, 4 days ago, completed
  inProgress: seedId('65f40', 5), // Damascus -> Tartus, yesterday, in_progress
  returnCompleted: seedId('65f40', 6), // Damascus -> Latakia, 3 days ago, completed return
} as const

function seedTrips(): StoredTrip[] {
  const created = iso(-2 * DAY)
  const truck = (n: number): Truck => {
    const t = seedTrucks()[n - 1]
    return { id: t.id, type: t.type, capacityKg: t.capacityKg, plateNumber: t.plateNumber }
  }
  const mk = (
    n: number,
    status: TripStatus,
    driverId: Id,
    truckN: number,
    pricePerKg: number,
    cityIds: Id[],
    startOffset: number,
    stepMs: number,
    returnOfTripId: Id | null,
    updatedOffset?: number,
  ): StoredTrip => {
    const stops = cityIds.map((cityId, order) =>
      seedStop(String(n), order, cityId, iso(startOffset + order * stepMs)),
    )
    return {
      id: seedId('65f40', n),
      status,
      driverId,
      truck: truck(truckN),
      capacityKg: truck(truckN).capacityKg,
      pricePerKg,
      stops,
      originCityId: cityIds[0],
      destinationCityId: cityIds[cityIds.length - 1],
      departureTime: stops[0].expectedTime,
      returnOfTripId,
      createdAt: created,
      updatedAt: updatedOffset === undefined ? created : iso(updatedOffset),
    }
  }

  const tomorrow = DAY
  const allCities = [LAT, JAB, BAN, TAR, HOM, DAM]
  const reversed = [DAM, HOM, TAR, BAN, JAB, LAT]

  return [
    // T1: full corridor, tomorrow 06:00 -> ~16:00
    mk(1, 'scheduled', SEED_IDS.driver1, 1, 150, allCities, tomorrow + 6 * HOUR, 90 * 60000, null),
    // T2: return trip, day after tomorrow; first city = T1 last city (Damascus)
    mk(
      2,
      'scheduled',
      SEED_IDS.driver1,
      2,
      165,
      reversed,
      2 * DAY + 6 * HOUR,
      2 * HOUR,
      SEED_TRIP_IDS.corridor,
    ),
    // T3: shorter Tartus -> Homs -> Damascus, tomorrow 08:00
    mk(
      3,
      'scheduled',
      SEED_IDS.driver2,
      3,
      180,
      [TAR, HOM, DAM],
      tomorrow + 8 * HOUR,
      90 * 60000,
      null,
    ),
    // T4: completed outbound, 4 days ago
    mk(
      4,
      'completed',
      SEED_IDS.driver2,
      4,
      140,
      [LAT, JAB, TAR, HOM, DAM],
      -4 * DAY + 6 * HOUR,
      2 * HOUR,
      null,
      -4 * DAY + 16 * HOUR,
    ),
    // T5: in progress return-ish leg, departed yesterday
    mk(
      5,
      'in_progress',
      SEED_IDS.driver1,
      2,
      160,
      [DAM, HOM, TAR],
      -DAY - 4 * HOUR,
      3 * HOUR,
      null,
      -10 * HOUR,
    ),
    // T6: completed return of T4 (Damascus -> Latakia), 3 days ago, carries a delivered load
    mk(
      6,
      'completed',
      SEED_IDS.driver2,
      4,
      155,
      reversed,
      -3 * DAY + 6 * HOUR,
      2.5 * HOUR,
      SEED_TRIP_IDS.completed,
      -3 * DAY + 19 * HOUR,
    ),
  ]
}

export const SEED_LOAD_IDS = {
  openTomatoes: seedId('65f50', 1),
  matchedOnions: seedId('65f50', 2),
  deliveredCitrus: seedId('65f50', 3),
  deliveredPotatoes: seedId('65f50', 4),
  openPeppers: seedId('65f50', 5),
  cancelledGrapes: seedId('65f50', 6),
  cucumbersPending: seedId('65f50', 7),
  zucchiniRejected: seedId('65f50', 8),
  mintCancelled: seedId('65f50', 9),
} as const

function seedLoads(): StoredLoad[] {
  const mk = (
    n: number,
    ownerId: Id,
    status: Load['status'],
    productType: string,
    weightKg: number,
    pickupCityId: Id,
    dropoffCityId: Id,
    readyOffset: number,
    notes: string | null,
    activeRequestId: Id | null = null,
    createdOffset = -2 * DAY,
  ): StoredLoad => ({
    id: seedId('65f50', n),
    status,
    ownerId,
    productType,
    weightKg,
    pickupCityId,
    pickupCityName: cityName(pickupCityId),
    dropoffCityId,
    dropoffCityName: cityName(dropoffCityId),
    readyTime: iso(readyOffset),
    notes,
    activeRequestId,
    createdAt: iso(createdOffset),
    updatedAt: iso(createdOffset),
  })

  return [
    mk(1, SEED_IDS.shipper1, 'open', 'طماطم', 800, TAR, HOM, DAY + 5 * HOUR, 'كرتون، يُحفظ في الظل'),
    mk(
      2,
      SEED_IDS.shipper2,
      'matched',
      'بصل',
      500,
      HOM,
      DAM,
      DAY + 12 * HOUR,
      null,
      SEED_REQUEST_IDS.acceptedOnions,
    ),
    mk(
      3,
      SEED_IDS.shipper1,
      'delivered',
      'حمضيات',
      300,
      DAM,
      LAT,
      -3 * DAY + 5 * HOUR,
      null,
      null,
      -3 * DAY - 2 * HOUR,
    ),
    mk(
      4,
      SEED_IDS.shipper2,
      'delivered',
      'بطاطا',
      1000,
      LAT,
      DAM,
      -4 * DAY + 5 * HOUR,
      'معبأة في أكياس 25 كغ',
      null,
      -4 * DAY - 2 * HOUR,
    ),
    mk(5, SEED_IDS.shipper2, 'open', 'فلفل', 600, JAB, DAM, DAY + 6.5 * HOUR, null),
    mk(6, SEED_IDS.shipper1, 'cancelled', 'عنب', 450, BAN, TAR, DAY + 9 * HOUR, null),
    mk(
      7,
      SEED_IDS.shipper2,
      'open',
      'خيار',
      350,
      BAN,
      HOM,
      DAY + 8 * HOUR,
      null,
      SEED_REQUEST_IDS.pendingCucumbers,
    ),
    mk(8, SEED_IDS.shipper1, 'open', 'كوسا', 450, TAR, DAM, DAY + 9 * HOUR, null),
    mk(9, SEED_IDS.shipper1, 'open', 'نعناع', 200, JAB, HOM, DAY + 7 * HOUR, null),
  ]
}

// request ids fixed for seeds
export const SEED_REQUEST_IDS = {
  pendingCucumbers: seedId('65f60', 1),
  acceptedOnions: seedId('65f60', 2),
  rejectedZucchini: seedId('65f60', 3),
  deliveredPotatoes: seedId('65f60', 4),
  deliveredCitrus: seedId('65f60', 5),
  cancelledMint: seedId('65f60', 6),
} as const

function seedRequests(): StoredRequest[] {
  const trips = seedTrips()
  const stopOf = (tripN: number, order: number) => {
    const trip = trips.find((candidate) => candidate.id === seedId('65f40', tripN))
    const stop = trip?.stops[order]
    if (!stop) throw new Error('seed trip missing')
    return { ...stop }
  }
  const mk = (
    n: number,
    status: RequestStatus,
    loadId: Id,
    tripN: number,
    shipperId: Id,
    driverId: Id,
    productType: string,
    weightKg: number,
    pickupOrder: number,
    dropoffOrder: number,
    pricePerKg: number,
    extra: Partial<StoredRequest>,
    createdOffset: number,
  ): StoredRequest => ({
    id: seedId('65f60', n),
    status,
    loadId,
    tripId: seedId('65f40', tripN),
    shipperId,
    driverId,
    productType,
    weightKg,
    pickupStop: stopOf(tripN, pickupOrder),
    dropoffStop: stopOf(tripN, dropoffOrder),
    pricePerKg,
    totalPrice: pricePerKg * weightKg,
    deliveryCode: null,
    acceptedAt: null,
    deliveredAt: null,
    createdAt: iso(createdOffset),
    updatedAt: iso(createdOffset),
    ...extra,
  })

  return [
    // pending: cucumbers Baniyas -> Homs on T1 (driver1)
    mk(
      1,
      'pending',
      SEED_LOAD_IDS.cucumbersPending,
      1,
      SEED_IDS.shipper2,
      SEED_IDS.driver1,
      'خيار',
      350,
      2,
      4,
      150,
      {},
      -2 * HOUR,
    ),
    // accepted: onions Homs -> Damascus on T1, holds a delivery code
    mk(
      2,
      'accepted',
      SEED_LOAD_IDS.matchedOnions,
      1,
      SEED_IDS.shipper2,
      SEED_IDS.driver1,
      'بصل',
      500,
      4,
      5,
      150,
      { deliveryCode: '582913', acceptedAt: iso(-DAY) },
      -DAY - HOUR,
    ),
    // rejected: zucchini Tartus -> Damascus on T1, load back to open
    mk(
      3,
      'rejected',
      SEED_LOAD_IDS.zucchiniRejected,
      1,
      SEED_IDS.shipper1,
      SEED_IDS.driver1,
      'كوسا',
      450,
      3,
      5,
      150,
      {},
      -30 * HOUR,
    ),
    // delivered: potatoes Latakia -> Damascus on completed T4 (driver2)
    mk(
      4,
      'delivered',
      SEED_LOAD_IDS.deliveredPotatoes,
      4,
      SEED_IDS.shipper2,
      SEED_IDS.driver2,
      'بطاطا',
      1000,
      0,
      4,
      140,
      {
        deliveryCode: '220144',
        acceptedAt: iso(-4 * DAY + 8 * HOUR),
        deliveredAt: iso(-4 * DAY + 15 * HOUR),
      },
      -4 * DAY - HOUR,
    ),
    // delivered: citrus Damascus -> Latakia on completed return T6 (driver2)
    mk(
      5,
      'delivered',
      SEED_LOAD_IDS.deliveredCitrus,
      6,
      SEED_IDS.shipper1,
      SEED_IDS.driver2,
      'حمضيات',
      300,
      0,
      5,
      155,
      {
        deliveryCode: '731204',
        acceptedAt: iso(-3 * DAY + 8 * HOUR),
        deliveredAt: iso(-3 * DAY + 18 * HOUR),
      },
      -3 * DAY - HOUR,
    ),
    // cancelled by the shipper: mint Jableh -> Homs on T1, load back to open
    mk(
      6,
      'cancelled',
      SEED_LOAD_IDS.mintCancelled,
      1,
      SEED_IDS.shipper1,
      SEED_IDS.driver1,
      'نعناع',
      200,
      1,
      4,
      150,
      {},
      -5 * HOUR,
    ),
  ]
}

function seedRatings(): StoredRating[] {
  // both sides rated the delivered potatoes request on T4
  return [
    {
      id: seedId('65f70', 1),
      requestId: SEED_REQUEST_IDS.deliveredPotatoes,
      raterId: SEED_IDS.shipper2,
      ratedUserId: SEED_IDS.driver2,
      score: 5,
      comment: 'تسليم في الوقت وبحذر',
      createdAt: iso(-4 * DAY + 16 * HOUR),
    },
    {
      id: seedId('65f70', 2),
      requestId: SEED_REQUEST_IDS.deliveredPotatoes,
      raterId: SEED_IDS.driver2,
      ratedUserId: SEED_IDS.shipper2,
      score: 4,
      comment: 'حمولة جاهزة ومعبأة جيدًا',
      createdAt: iso(-4 * DAY + 16 * HOUR),
    },
  ]
}
