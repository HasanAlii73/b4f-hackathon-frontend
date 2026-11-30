import { AppError } from '@/lib/errors'
import type {
  AdminAuditLogQuery,
  AdminLoadsQuery,
  AdminOverview,
  AdminRating,
  AdminRatingsQuery,
  AdminReasonPayload,
  AdminRequestsQuery,
  AdminTripDetail,
  AdminTripStatusPayload,
  AdminTripsQuery,
  AdminUser,
  AdminUserActivePayload,
  AdminUsersQuery,
  AuditLogEntry,
  Id,
  IsoDate,
  Load,
  Paginated,
  Request,
  Trip,
  UserRole,
} from '@/types'
import { COLLECTION_KEYS, delay, newId, nowIso, readCollection, writeCollection } from './db'
import { readMockUsers, writeMockUsers, type MockUser } from './mockAuth'
import {
  activeRequestOnLoad,
  findStoredLoad,
  findStoredTrip,
  findUser,
  readAttemptMap,
  readLoads,
  readRatings,
  readRequests,
  readTrips,
  sortByCreatedDesc,
  toLoad,
  toTrip,
  toUserSummary,
  viewer,
  writeAttemptMap,
  type StoredLoad,
  type StoredRequest,
  type StoredTrip,
} from './shared'

// Contract 5.11 admin endpoints, backed by the same in-memory collections as
// the shipper/driver mocks so actions visibly change the data.

const WRONG_CODE_WINDOW_MS = 15 * 60 * 1000
const WRONG_CODE_LIMIT = 5

function requireAdmin() {
  const view = viewer()
  if (view.role !== 'admin') {
    throw new AppError('هذا الإجراء متاح للمديرين فقط', 'FORBIDDEN', 403)
  }
  return view
}

function adminActor() {
  const view = requireAdmin()
  const user = readMockUsers().find((candidate) => candidate.id === view.id)
  return { id: view.id, email: user?.email ?? '' }
}

function requireReason(payload: { reason?: string }) {
  const reason = payload.reason?.trim() ?? ''
  if (reason.length < 5 || reason.length > 300) {
    throw new AppError('يجب أن يكون السبب بين 5 و300 حرفًا', undefined, 400)
  }
  return reason
}

function readAuditLog(): AuditLogEntry[] {
  return readCollection<AuditLogEntry>(COLLECTION_KEYS.auditLog, () => [])
}

function writeAuditLog(entries: AuditLogEntry[]) {
  writeCollection(COLLECTION_KEYS.auditLog, entries)
}

function audit(
  actor: { id: Id; email: string },
  action: string,
  targetType: string,
  targetId: Id,
  reason: string,
) {
  writeAuditLog([
    ...readAuditLog(),
    { id: newId(), adminId: actor.id, adminEmail: actor.email, action, targetType, targetId, reason, createdAt: nowIso() },
  ])
}

function paginate<T>(items: T[], query: { page?: number; limit?: number }): Paginated<T> {
  const page = query.page && query.page > 0 ? Math.floor(query.page) : 1
  const limit =
    query.limit && query.limit > 0 ? Math.min(100, Math.floor(query.limit)) : 20
  const start = (page - 1) * limit
  return { items: items.slice(start, start + limit), page, limit, total: items.length }
}

function includesQuery(haystack: string | null | undefined, q: string | undefined) {
  if (!q) return true
  return (haystack ?? '').toLowerCase().includes(q.trim().toLowerCase())
}

// ---- admin visibility (contract 3.4 / 5.11): both phones filled, code hidden ----

function toAdminUser(user: MockUser): AdminUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    phone: user.phone ?? null,
    isActive: user.isActive,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function toAdminTrip(trip: StoredTrip, requests: StoredRequest[]): Trip {
  const base = toTrip(trip, requests)
  return { ...base, driver: toUserSummary(findUser(trip.driverId)) }
}

function toAdminLoad(load: StoredLoad): Load {
  const base = toLoad(load)
  return { ...base, owner: toUserSummary(findUser(load.ownerId)) }
}

function toAdminRequest(request: StoredRequest): Request {
  const { shipperId, driverId, ...rest } = request
  return {
    ...rest,
    driver: toUserSummary(findUser(driverId)),
    shipper: toUserSummary(findUser(shipperId)),
    deliveryCode: null,
    myRating: null,
    otherRating: null,
  }
}

function findAdminUser(users: MockUser[], id: Id) {
  const user = users.find((candidate) => candidate.id === id)
  if (!user) throw new AppError('المستخدم غير موجود', 'USER_NOT_FOUND', 404)
  return user
}

function findAdminRequest(requests: StoredRequest[], id: Id) {
  const request = requests.find((candidate) => candidate.id === id)
  if (!request) throw new AppError('الطلب غير موجود', 'REQUEST_NOT_FOUND', 404)
  return request
}

function findAdminRating(ratings: ReturnType<typeof readRatings>, id: Id) {
  const rating = ratings.find((candidate) => candidate.id === id)
  if (!rating) throw new AppError('التقييم غير موجود', 'RATING_NOT_FOUND', 404)
  return rating
}

function recentWrongAttempts(requestId: Id) {
  const cutoff = Date.now() - WRONG_CODE_WINDOW_MS
  return (readAttemptMap()[requestId] ?? []).filter((at) => Date.parse(at) > cutoff)
}

function isLockedRequest(request: StoredRequest) {
  return request.status === 'accepted' && recentWrongAttempts(request.id).length >= WRONG_CODE_LIMIT
}

function reopenLoadForRequest(loads: StoredLoad[], request: StoredRequest, timestamp: IsoDate) {
  const load = loads.find((candidate) => candidate.id === request.loadId)
  if (load && load.activeRequestId === request.id) {
    load.status = 'open'
    load.activeRequestId = null
    load.updatedAt = timestamp
  }
}

function persistTrips(trips: StoredTrip[]) {
  writeCollection(COLLECTION_KEYS.trips, trips)
}
function persistLoads(loads: StoredLoad[]) {
  writeCollection(COLLECTION_KEYS.loads, loads)
}
function persistRequests(requests: StoredRequest[]) {
  writeCollection(COLLECTION_KEYS.requests, requests)
}

// ---- overview (contract example fixture; kept stable for the demo) ----

const OVERVIEW_EXAMPLE: AdminOverview = {
  users: { shipper: 4, driver: 2, admin: 1, disabled: 1 },
  trips: { scheduled: 3, in_progress: 1, completed: 3, cancelled: 0 },
  loads: { open: 5, matched: 1, delivered: 9, cancelled: 0 },
  requests: { pending: 2, accepted: 1, rejected: 1, delivered: 7, cancelled: 0 },
  stuck: {
    acceptedOnDepartedTrips: 1,
    tripsInProgressOver24h: 0,
    lockedDeliveries: 0,
    openLoadsOlderThan7Days: 2,
  },
  stats: { baselineCostPerKg: 250, platformAvgCostPerKg: 128 },
}

export async function overview(): Promise<AdminOverview> {
  await delay()
  requireAdmin()
  return {
    users: { ...OVERVIEW_EXAMPLE.users },
    trips: { ...OVERVIEW_EXAMPLE.trips },
    loads: { ...OVERVIEW_EXAMPLE.loads },
    requests: { ...OVERVIEW_EXAMPLE.requests },
    stuck: { ...OVERVIEW_EXAMPLE.stuck },
    stats: { ...OVERVIEW_EXAMPLE.stats },
  }
}

// ---- users ----

export async function users(query: AdminUsersQuery = {}): Promise<Paginated<AdminUser>> {
  await delay()
  requireAdmin()
  const q = query.q?.trim().toLowerCase()
  const items = sortByCreatedDesc(
    readMockUsers()
      .filter((user) => !query.role || user.role === query.role)
      .filter((user) => query.isActive === undefined || user.isActive === query.isActive)
      .filter(
        (user) =>
          !q ||
          user.name.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q),
      ),
  ).map(toAdminUser)
  return paginate(items, query)
}

export async function user(id: Id): Promise<AdminUser> {
  await delay()
  requireAdmin()
  return toAdminUser(findAdminUser(readMockUsers(), id))
}

export async function setUserActive(
  id: Id,
  payload: AdminUserActivePayload,
): Promise<AdminUser> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  const users = readMockUsers()
  const target = findAdminUser(users, id)

  if (payload.isActive === false) {
    if (target.id === actor.id) {
      throw new AppError('لا يمكنك تعطيل حسابك الحالي', 'CANNOT_DISABLE_SELF', 409)
    }
    if (
      target.role === 'admin' &&
      target.isActive &&
      !users.some((user) => user.role === 'admin' && user.isActive && user.id !== target.id)
    ) {
      throw new AppError('لا يمكن تعطيل آخر حساب مدير نشط', 'LAST_ADMIN', 409)
    }
  }

  target.isActive = payload.isActive
  target.updatedAt = nowIso()
  writeMockUsers(users)
  audit(
    actor,
    payload.isActive ? 'user.enable' : 'user.disable',
    'user',
    target.id,
    reason,
  )
  return toAdminUser(target)
}

// ---- trips ----

export async function trips(query: AdminTripsQuery = {}): Promise<Paginated<Trip>> {
  await delay()
  requireAdmin()
  const requests = readRequests()
  const trips = readTrips()
  const q = query.q?.trim().toLowerCase()
  const items = sortByCreatedDesc(
    trips
      .filter((trip) => !query.status || trip.status === query.status)
      .filter((trip) => !query.driverId || trip.driverId === query.driverId)
      .filter(
        (trip) =>
          !q ||
          trip.stops.some((stop) => stop.cityName.toLowerCase().includes(q)),
      )
      .map((trip) => toAdminTrip(trip, requests)),
  )
  return paginate(items, query)
}

export async function trip(id: Id): Promise<AdminTripDetail> {
  await delay()
  requireAdmin()
  const trips = readTrips()
  const requests = readRequests()
  const stored = findStoredTrip(trips, id)
  return {
    ...toAdminTrip(stored, requests),
    requests: sortByCreatedDesc(
      requests.filter((request) => request.tripId === stored.id).map(toAdminRequest),
    ),
  }
}

export async function setTripStatus(
  id: Id,
  payload: AdminTripStatusPayload,
): Promise<Trip> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  if (payload.status !== 'completed' && payload.status !== 'cancelled') {
    throw new AppError('حالة غير صالحة', undefined, 400)
  }

  const trips = readTrips()
  const requests = readRequests()
  const loads = readLoads()
  const stored = findStoredTrip(trips, id)
  if (stored.status !== 'scheduled' && stored.status !== 'in_progress') {
    throw new AppError('لا يمكن تنفيذ هذا الإجراء في الحالة الحالية', 'INVALID_STATUS_TRANSITION', 409)
  }

  const tripRequests = requests.filter((request) => request.tripId === stored.id)
  const hasUndelivered = tripRequests.some((request) => request.status === 'accepted')
  if (payload.status === 'completed' && hasUndelivered && !payload.forceCancelUndelivered) {
    throw new AppError(
      'توجد طلبات مقبولة غير مسلّمة على هذه الرحلة',
      'TRIP_HAS_UNDELIVERED_REQUESTS',
      409,
    )
  }

  const timestamp = nowIso()
  for (const request of tripRequests) {
    if (request.status === 'pending') {
      request.status = 'rejected'
      request.updatedAt = timestamp
      reopenLoadForRequest(loads, request, timestamp)
    } else if (request.status === 'accepted') {
      // only reachable for 'cancelled', or 'completed' with forceCancelUndelivered
      request.status = 'cancelled'
      request.updatedAt = timestamp
      reopenLoadForRequest(loads, request, timestamp)
    }
  }
  stored.status = payload.status
  stored.updatedAt = timestamp

  persistTrips(trips)
  persistRequests(requests)
  persistLoads(loads)
  audit(actor, 'trip.status', 'trip', stored.id, reason)
  return toAdminTrip(stored, requests)
}

// ---- loads ----

export async function loads(query: AdminLoadsQuery = {}): Promise<Paginated<Load>> {
  await delay()
  requireAdmin()
  const requests = readRequests()
  const q = query.q?.trim().toLowerCase()
  const items = sortByCreatedDesc(
    readLoads()
      .filter((load) => !query.status || load.status === query.status)
      .filter((load) => !query.ownerId || load.ownerId === query.ownerId)
      .filter(
        (load) =>
          !q ||
          includesQuery(load.productType, q) ||
          includesQuery(load.notes, q),
      )
      // a load shows its active request so the UI can link to it
      .map((load) => {
        const active = activeRequestOnLoad(requests, load)
        return { ...toAdminLoad(load), activeRequestId: active?.id ?? null }
      }),
  )
  return paginate(items, query)
}

export async function load(id: Id): Promise<Load> {
  await delay()
  requireAdmin()
  const requests = readRequests()
  const stored = findStoredLoad(readLoads(), id)
  const active = activeRequestOnLoad(requests, stored)
  return { ...toAdminLoad(stored), activeRequestId: active?.id ?? null }
}

export async function cancelLoad(id: Id, payload: AdminReasonPayload): Promise<Load> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  const loads = readLoads()
  const requests = readRequests()
  const stored = findStoredLoad(loads, id)

  if (stored.status !== 'open') {
    throw new AppError('لا يمكن تنفيذ هذا الإجراء في الحالة الحالية', 'INVALID_STATUS_TRANSITION', 409)
  }
  if (activeRequestOnLoad(requests, stored)) {
    throw new AppError('لهذه الحمولة طلب نشط', 'LOAD_HAS_ACTIVE_REQUEST', 409)
  }

  stored.status = 'cancelled'
  stored.updatedAt = nowIso()
  persistLoads(loads)
  audit(actor, 'load.cancel', 'load', stored.id, reason)
  return toAdminLoad(stored)
}

// ---- requests ----

export async function requests(query: AdminRequestsQuery = {}): Promise<Paginated<Request>> {
  await delay()
  requireAdmin()
  const items = sortByCreatedDesc(
    readRequests()
      .filter((request) => !query.status || request.status === query.status)
      .filter((request) => !query.tripId || request.tripId === query.tripId)
      .filter((request) => !query.loadId || request.loadId === query.loadId)
      .filter((request) => query.locked !== true || isLockedRequest(request))
      .map(toAdminRequest),
  )
  return paginate(items, query)
}

export async function request(id: Id): Promise<Request> {
  await delay()
  requireAdmin()
  return toAdminRequest(findAdminRequest(readRequests(), id))
}

export async function cancelRequest(id: Id, payload: AdminReasonPayload): Promise<Request> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  const requests = readRequests()
  const loads = readLoads()
  const stored = findAdminRequest(requests, id)

  if (stored.status !== 'pending' && stored.status !== 'accepted') {
    throw new AppError('لا يمكن إلغاء هذا الطلب', 'INVALID_STATUS_TRANSITION', 409)
  }

  stored.status = 'cancelled'
  stored.updatedAt = nowIso()
  reopenLoadForRequest(loads, stored, stored.updatedAt)
  persistRequests(requests)
  persistLoads(loads)
  audit(actor, 'request.cancel', 'request', stored.id, reason)
  return toAdminRequest(stored)
}

export async function resetDeliveryAttempts(
  id: Id,
  payload: AdminReasonPayload,
): Promise<Request> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  const requests = readRequests()
  const stored = findAdminRequest(requests, id)

  if (stored.status !== 'accepted') {
    throw new AppError('لا يمكن تنفيذ هذا الإجراء في الحالة الحالية', 'INVALID_STATUS_TRANSITION', 409)
  }

  const attempts = readAttemptMap()
  delete attempts[stored.id]
  writeAttemptMap(attempts)
  stored.updatedAt = nowIso()
  persistRequests(requests)
  audit(actor, 'request.reset-delivery-attempts', 'request', stored.id, reason)
  return toAdminRequest(stored)
}

// ---- ratings ----

function ratingUser(userId: Id) {
  const user = findUser(userId)
  return { id: user.id, name: user.name, role: user.role as UserRole }
}

function toAdminRating(rating: ReturnType<typeof readRatings>[number]): AdminRating {
  return {
    id: rating.id,
    requestId: rating.requestId,
    fromUser: ratingUser(rating.raterId),
    toUser: ratingUser(rating.ratedUserId),
    score: rating.score,
    comment: rating.comment,
    createdAt: rating.createdAt,
  }
}

export async function ratings(query: AdminRatingsQuery = {}): Promise<Paginated<AdminRating>> {
  await delay()
  requireAdmin()
  const items = sortByCreatedDesc(
    readRatings()
      .filter((rating) => !query.requestId || rating.requestId === query.requestId)
      .filter((rating) => !query.fromUserId || rating.raterId === query.fromUserId)
      .filter((rating) => !query.toUserId || rating.ratedUserId === query.toUserId)
      .map(toAdminRating),
  )
  return paginate(items, query)
}

export async function deleteRating(id: Id, payload: AdminReasonPayload): Promise<void> {
  await delay()
  const actor = adminActor()
  const reason = requireReason(payload)
  const ratings = readRatings()
  const rating = findAdminRating(ratings, id)

  const remaining = ratings.filter((candidate) => candidate.id !== rating.id)
  writeCollection(COLLECTION_KEYS.ratings, remaining)

  // recompute the rated user's aggregate from scratch (contract 5.11)
  const users = readMockUsers()
  const target = users.find((user) => user.id === rating.ratedUserId)
  if (target) {
    const theirs = remaining.filter((candidate) => candidate.ratedUserId === target.id)
    target.ratingCount = theirs.length
    target.ratingAvg =
      theirs.length === 0
        ? null
        : Math.round(
            (theirs.reduce((total, candidate) => total + candidate.score, 0) / theirs.length) * 10,
          ) / 10
    target.updatedAt = nowIso()
    writeMockUsers(users)
  }

  audit(actor, 'rating.delete', 'rating', rating.id, reason)
}

// ---- audit log ----

export async function auditLog(query: AdminAuditLogQuery = {}): Promise<Paginated<AuditLogEntry>> {
  await delay()
  requireAdmin()
  const items = sortByCreatedDesc(
    readAuditLog()
      .filter((entry) => !query.action || entry.action === query.action)
      .filter((entry) => !query.adminId || entry.adminId === query.adminId),
  )
  return paginate(items, query)
}

