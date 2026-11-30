import { AppError } from '@/lib/errors'
import { COLLECTION_KEYS, delay, newId, nowIso, writeCollection } from './db'
import { readMockUsers, writeMockUsers } from './mockAuth'
import {
  activeRequestOnLoad,
  assertRequestParty,
  findStoredRequest,
  findStoredTrip,
  findTripStops,
  generateDeliveryCode,
  readAttemptMap,
  readLoads,
  readRatings,
  readRequests,
  readTrips,
  remainingForPair,
  requireRole,
  sortByCreatedDesc,
  toViewerRequest,
  viewer,
  writeAttemptMap,
  type StoredLoad,
  type StoredRequest,
  type StoredRating,
} from './shared'
import type {
  CreateRatingPayload,
  CreateRequestPayload,
  DeliverPayload,
  IncomingRequestsQuery,
  MyRequestsQuery,
  RatingResponse,
  Request,
  UpdateRequestPayload,
} from '@/types/domain'

const MAX_DELIVER_ATTEMPTS = 5
const DELIVER_WINDOW_MS = 15 * 60 * 1000

function persistRequests(requests: StoredRequest[]) {
  writeCollection(COLLECTION_KEYS.requests, requests)
}

function persistLoads(loads: StoredLoad[]) {
  writeCollection(COLLECTION_KEYS.loads, loads)
}

// POST /requests (shipper). Checks run in the contract's order.
export async function create(payload: CreateRequestPayload): Promise<Request> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])

  const loads = readLoads()
  const trips = readTrips()
  const requests = readRequests()

  const load = loads.find((candidate) => candidate.id === payload.loadId)
  if (!load) throw new AppError('الحمولة غير موجودة', 'LOAD_NOT_FOUND', 404)
  if (load.ownerId !== view.id) {
    throw new AppError('هذه الحمولة لا تخصك', 'LOAD_NOT_YOURS', 403)
  }
  const trip = trips.find((candidate) => candidate.id === payload.tripId)
  if (!trip) throw new AppError('الرحلة غير موجودة', 'TRIP_NOT_FOUND', 404)
  if (load.status !== 'open') {
    throw new AppError('هذه الحمولة لم تعد متاحة', 'LOAD_NOT_OPEN', 409)
  }
  if (activeRequestOnLoad(requests, load)) {
    throw new AppError('لهذه الحمولة طلب نشط بالفعل', 'LOAD_HAS_ACTIVE_REQUEST', 409)
  }

  // rules 1, 2, 3 and 5 of contract 3.2 -> TRIP_NOT_MATCHING
  if (trip.status !== 'scheduled') {
    throw new AppError('هذه الرحلة لم تعد مناسبة لهذه الحمولة', 'TRIP_NOT_MATCHING', 409)
  }
  const stops = findTripStops(trip, load.pickupCityId, load.dropoffCityId)
  if (!stops) {
    throw new AppError('هذه الرحلة لم تعد مناسبة لهذه الحمولة', 'TRIP_NOT_MATCHING', 409)
  }
  if (Date.parse(stops.pickupStop.expectedTime) < Date.parse(load.readyTime)) {
    throw new AppError('هذه الرحلة لم تعد مناسبة لهذه الحمولة', 'TRIP_NOT_MATCHING', 409)
  }
  if (trip.driverId === load.ownerId) {
    throw new AppError('هذه الرحلة لم تعد مناسبة لهذه الحمولة', 'TRIP_NOT_MATCHING', 409)
  }

  // rule 4: remaining capacity
  const remaining = remainingForPair(
    trip,
    requests,
    stops.pickupStop.order,
    stops.dropoffStop.order,
  )
  if (remaining === null || remaining < load.weightKg) {
    throw new AppError('لا تتسع الشاحنة لهذه الحمولة على هذا المقطع', 'CAPACITY_EXCEEDED', 409)
  }

  const timestamp = nowIso()
  const request: StoredRequest = {
    id: newId(),
    status: 'pending',
    loadId: load.id,
    tripId: trip.id,
    shipperId: view.id,
    driverId: trip.driverId,
    productType: load.productType,
    weightKg: load.weightKg,
    pickupStop: { ...stops.pickupStop },
    dropoffStop: { ...stops.dropoffStop },
    pricePerKg: trip.pricePerKg,
    totalPrice: trip.pricePerKg * load.weightKg,
    deliveryCode: null,
    acceptedAt: null,
    deliveredAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  load.activeRequestId = request.id
  load.updatedAt = timestamp
  persistLoads(loads)
  persistRequests([...requests, request])
  return toViewerRequest(request, view)
}

// GET /requests/mine (shipper), newest first
export async function mine(query: MyRequestsQuery = {}): Promise<Request[]> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper'])
  const requests = readRequests()
  return sortByCreatedDesc(
    requests.filter(
      (request) =>
        request.shipperId === view.id && (!query.status || request.status === query.status),
    ),
  ).map((request) => toViewerRequest(request, view))
}

// GET /requests/incoming (driver): requests on the caller's trips
export async function incoming(query: IncomingRequestsQuery = {}): Promise<Request[]> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  const trips = readTrips()
  const requests = readRequests()
  const myTripIds = new Set(trips.filter((trip) => trip.driverId === view.id).map((t) => t.id))
  return sortByCreatedDesc(
    requests.filter(
      (request) =>
        myTripIds.has(request.tripId) &&
        (!query.status || request.status === query.status) &&
        (!query.tripId || request.tripId === query.tripId),
    ),
  ).map((request) => toViewerRequest(request, view))
}

// GET /requests/:id — the shipper or the driver on it
export async function get(id: string): Promise<Request> {
  await delay()
  const view = viewer()
  const trips = readTrips()
  const requests = readRequests()
  const request = findStoredRequest(requests, id)
  assertRequestParty(request, trips, view)
  return toViewerRequest(request, view)
}

// PATCH /requests/:id (driver on the trip): accept or reject from pending
export async function respond(id: string, payload: UpdateRequestPayload): Promise<Request> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  const trips = readTrips()
  const requests = readRequests()
  const loads = readLoads()
  const request = findStoredRequest(requests, id)
  const trip = findStoredTrip(trips, request.tripId)
  if (trip.driverId !== view.id) {
    throw new AppError('هذا الطلب لا يخصك', undefined, 403)
  }
  if (request.status !== 'pending') {
    throw new AppError('لا يمكن تغيير حالة هذا الطلب', 'INVALID_STATUS_TRANSITION', 409)
  }

  const timestamp = nowIso()
  const load = loads.find((candidate) => candidate.id === request.loadId)

  if (payload.status === 'accepted') {
    // capacity is checked again at accept time (contract 5.6)
    const remaining = remainingForPair(
      trip,
      requests.filter((candidate) => candidate.id !== request.id),
      request.pickupStop.order,
      request.dropoffStop.order,
    )
    if (remaining === null || remaining < request.weightKg) {
      throw new AppError('لا تتسع الشاحنة لهذه الحمولة على هذا المقطع', 'CAPACITY_EXCEEDED', 409)
    }
    request.status = 'accepted'
    request.deliveryCode = generateDeliveryCode()
    request.acceptedAt = timestamp
    if (load) {
      load.status = 'matched'
      load.updatedAt = timestamp
    }
  } else {
    request.status = 'rejected'
    if (load && load.activeRequestId === request.id) {
      load.status = 'open'
      load.activeRequestId = null
      load.updatedAt = timestamp
    }
  }
  request.updatedAt = timestamp
  persistRequests(requests)
  persistLoads(loads)
  return toViewerRequest(request, view)
}

// POST /requests/:id/cancel (shipper or driver), per contract 5.6
export async function cancel(id: string): Promise<Request> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['shipper', 'driver'])
  const trips = readTrips()
  const requests = readRequests()
  const loads = readLoads()
  const request = findStoredRequest(requests, id)
  const trip = findStoredTrip(trips, request.tripId)

  if (view.role === 'shipper' && request.shipperId !== view.id) {
    throw new AppError('هذا الطلب لا يخصك', 'LOAD_NOT_YOURS', 403)
  }
  if (view.role === 'driver' && trip.driverId !== view.id) {
    throw new AppError('هذا الطلب لا يخصك', 'FORBIDDEN', 403)
  }

  const canCancelAsShipper =
    view.role === 'shipper' &&
    (request.status === 'pending' ||
      (request.status === 'accepted' &&
        trip.status === 'scheduled' &&
        Date.parse(trip.departureTime) > Date.now()))
  const canCancelAsDriver =
    view.role === 'driver' && request.status === 'accepted' && trip.status === 'scheduled'
  if (!canCancelAsShipper && !canCancelAsDriver) {
    throw new AppError('لا يمكن إلغاء هذا الطلب', 'INVALID_STATUS_TRANSITION', 409)
  }

  const timestamp = nowIso()
  request.status = 'cancelled'
  request.updatedAt = timestamp
  const load = loads.find((candidate) => candidate.id === request.loadId)
  if (load && load.activeRequestId === request.id) {
    load.status = 'open'
    load.activeRequestId = null
    load.updatedAt = timestamp
  }
  persistRequests(requests)
  persistLoads(loads)
  return toViewerRequest(request, view)
}

function recentWrongAttempts(attempts: Record<string, string[]>, requestId: string) {
  const cutoff = Date.now() - DELIVER_WINDOW_MS
  return (attempts[requestId] ?? []).filter((at) => Date.parse(at) > cutoff)
}

// POST /requests/:id/deliver (driver on the trip), only from accepted
export async function deliver(id: string, payload: DeliverPayload): Promise<Request> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  const trips = readTrips()
  const requests = readRequests()
  const loads = readLoads()
  const request = findStoredRequest(requests, id)
  const trip = findStoredTrip(trips, request.tripId)
  if (trip.driverId !== view.id) {
    throw new AppError('هذا الطلب لا يخصك', undefined, 403)
  }
  if (request.status !== 'accepted') {
    throw new AppError('لا يمكن تسليم هذا الطلب', 'INVALID_STATUS_TRANSITION', 409)
  }

  const attempts = readAttemptMap()
  const wrongAttempts = recentWrongAttempts(attempts, request.id)
  if (wrongAttempts.length >= MAX_DELIVER_ATTEMPTS) {
    throw new AppError('محاولات كثيرة، حاول مجددًا بعد 15 دقيقة', undefined, 429)
  }

  if (request.deliveryCode !== payload.deliveryCode.trim()) {
    attempts[request.id] = [...wrongAttempts, nowIso()]
    writeAttemptMap(attempts)
    throw new AppError('رمز التسليم غير صحيح', 'INVALID_DELIVERY_CODE', 400)
  }

  const timestamp = nowIso()
  request.status = 'delivered'
  request.deliveredAt = timestamp
  request.updatedAt = timestamp
  delete attempts[request.id]
  writeAttemptMap(attempts)
  const load = loads.find((candidate) => candidate.id === request.loadId)
  if (load) {
    load.status = 'delivered'
    load.activeRequestId = null
    load.updatedAt = timestamp
  }
  persistRequests(requests)
  persistLoads(loads)
  return toViewerRequest(request, view)
}

// POST /requests/:id/rating — shipper rates the driver, driver rates the shipper
export async function rate(id: string, payload: CreateRatingPayload): Promise<RatingResponse> {
  await delay()
  const view = viewer()
  const trips = readTrips()
  const requests = readRequests()
  const request = findStoredRequest(requests, id)
  assertRequestParty(request, trips, view)

  if (request.status !== 'delivered') {
    throw new AppError('لا يمكن التقييم قبل تسليم الطلب', 'NOT_DELIVERED', 409)
  }
  const ratings = readRatings()
  if (ratings.some((rating) => rating.requestId === request.id && rating.raterId === view.id)) {
    throw new AppError('لقد قيّمت هذا الطلب مسبقًا', 'ALREADY_RATED', 409)
  }
  if (!Number.isInteger(payload.score) || payload.score < 1 || payload.score > 5) {
    throw new AppError('التقييم يجب أن يكون عددًا صحيحًا بين 1 و5', undefined, 400)
  }
  if (payload.comment !== undefined && payload.comment.length > 300) {
    throw new AppError('التعليق يجب ألا يتجاوز 300 حرف', undefined, 400)
  }

  const isDriver = request.driverId === view.id
  const ratedUserId = isDriver ? request.shipperId : request.driverId
  const timestamp = nowIso()
  const rating: StoredRating = {
    id: newId(),
    requestId: request.id,
    raterId: view.id,
    ratedUserId,
    score: payload.score,
    comment: payload.comment?.trim() ? payload.comment.trim() : null,
    createdAt: timestamp,
  }
  writeCollection(COLLECTION_KEYS.ratings, [...ratings, rating])

  // refresh the rated user's aggregates in the users store used by mockAuth
  const allForUser = [...ratings, rating].filter((r) => r.ratedUserId === ratedUserId)
  const avg = allForUser.reduce((total, r) => total + r.score, 0) / allForUser.length
  const users = readMockUsers()
  const target = users.find((user) => user.id === ratedUserId)
  if (target) {
    target.ratingAvg = Math.round(avg * 10) / 10
    target.ratingCount = allForUser.length
    writeMockUsers(users)
  }

  return {
    id: rating.id,
    requestId: rating.requestId,
    score: rating.score,
    comment: rating.comment,
    createdAt: rating.createdAt,
  }
}
