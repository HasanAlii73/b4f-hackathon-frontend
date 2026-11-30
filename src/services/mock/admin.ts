import { AppError } from '@/lib/errors'
import {
  COLLECTION_KEYS,
  delay,
  newId,
  nowIso,
  readCollection,
  writeCollection,
} from './db'
import { readMockUsers, writeMockUsers, type MockUser } from './mockAuth'
import {
  corridorStats,
  findStoredLoad,
  findStoredRequest,
  findStoredTrip,
  findUser,
  readAttemptMap,
  readLoads,
  readRatings,
  readRequests,
  readTrips,
  toLoad,
  toTrip,
  toUserSummary,
  viewer,
  type StoredRating,
  type StoredRequest,
} from './shared'
import type {
  AdminAuditLogQuery,
  AdminLoadsQuery,
  AdminOverview,
  AdminRating,
  AdminRequestsQuery,
  AdminRatingsQuery,
  AdminTripDetail,
  AdminTripsQuery,
  AdminUser,
  AdminUsersQuery,
  AuditLogEntry,
  Id,
  Load,
  Paginated,
  Request,
  Trip,
} from '@/types'

const MAX_LIMIT = 100
const DEFAULT_LIMIT = 20
const DELIVER_WINDOW_MS = 15 * 60 * 1000
const MAX_DELIVER_ATTEMPTS = 5
const OPEN_LOAD_AGE_MS = 7 * 24 * 60 * 60 * 1000
const TRIP_OVERDUE_MS = 24 * 60 * 60 * 1000

function requireAdmin() {
  const view = viewer()
  if (view.role !== 'admin') {
    throw new AppError('ليس لديك صلاحية للوصول إلى لوحة الإدارة', 'FORBIDDEN', 403)
  }
  return view
}

function normalizePage(page?: number, limit?: number) {
  return {
    page: Math.max(1, page ?? 1),
    limit: Math.min(MAX_LIMIT, Math.max(1, limit ?? DEFAULT_LIMIT)),
  }
}

function paginate<T>(items: T[], page = 1, limit = DEFAULT_LIMIT): Paginated<T> {
  const { page: safePage, limit: safeLimit } = normalizePage(page, limit)
  const start = (safePage - 1) * safeLimit
  return {
    items: items.slice(start, start + safeLimit),
    page: safePage,
    limit: safeLimit,
    total: items.length,
  }
}

function includes(value: string | null | undefined, query: string | undefined) {
  if (!query) return true
  return (value ?? '').toLowerCase().includes(query.trim().toLowerCase())
}

function byCreatedDesc<T extends { createdAt: string }>(a: T, b: T) {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt)
}

function toAdminUser(user: MockUser): AdminUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    phone: user.phone,
    isActive: user.isActive,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function toAdminTrip(trip: ReturnType<typeof readTrips>[number], requests: StoredRequest[]): Trip {
  const base = toTrip(trip, requests)
  const driver = findUser(trip.driverId)
  return { ...base, driver: { ...base.driver, phone: driver.phone } }
}

function toAdminRequest(request: StoredRequest): Request {
  const driver = findUser(request.driverId)
  const shipper = findUser(request.shipperId)
  return {
    ...request,
    driver: { ...toUserSummary(driver), phone: driver.phone },
    shipper: { ...toUserSummary(shipper), phone: shipper.phone },
    deliveryCode: null,
    myRating: null,
  }
}

function lockedRequestIds(requests: StoredRequest[]) {
  const attempts = readAttemptMap()
  const cutoff = Date.now() - DELIVER_WINDOW_MS
  const locked = new Set<Id>()
  for (const request of requests) {
    if (request.status !== 'accepted') continue
    const recent = (attempts[request.id] ?? []).filter((at) => Date.parse(at) > cutoff)
    if (recent.length >= MAX_DELIVER_ATTEMPTS) locked.add(request.id)
  }
  return locked
}

export function readAuditLog(): AuditLogEntry[] {
  return readCollection<AuditLogEntry>(COLLECTION_KEYS.auditLog, () => [])
}

export function writeAuditLog(entries: AuditLogEntry[]) {
  writeCollection(COLLECTION_KEYS.auditLog, entries)
}

export function appendAuditLog(
  entry: Omit<AuditLogEntry, 'id' | 'createdAt'>,
): AuditLogEntry {
  const items = readAuditLog()
  const created: AuditLogEntry = { ...entry, id: newId(), createdAt: nowIso() }
  writeAuditLog([...items, created])
  return created
}

// GET /admin/overview
export async function overview(): Promise<AdminOverview> {
  await delay()
  requireAdmin()

  const users = readMockUsers()
  const trips = readTrips()
  const loads = readLoads()
  const requests = readRequests()
  const locked = lockedRequestIds(requests)
  const now = Date.now()

  const tripById = new Map(trips.map((trip) => [trip.id, trip]))
  const openLoadsOlderThan7Days = loads.filter(
    (load) =>
      load.status === 'open' && now - Date.parse(load.createdAt) > OPEN_LOAD_AGE_MS,
  ).length

  return {
    users: {
      shipper: users.filter((user) => user.role === 'shipper').length,
      driver: users.filter((user) => user.role === 'driver').length,
      admin: users.filter((user) => user.role === 'admin').length,
      disabled: users.filter((user) => !user.isActive).length,
    },
    trips: {
      scheduled: trips.filter((trip) => trip.status === 'scheduled').length,
      in_progress: trips.filter((trip) => trip.status === 'in_progress').length,
      completed: trips.filter((trip) => trip.status === 'completed').length,
      cancelled: trips.filter((trip) => trip.status === 'cancelled').length,
    },
    loads: {
      open: loads.filter((load) => load.status === 'open').length,
      matched: loads.filter((load) => load.status === 'matched').length,
      delivered: loads.filter((load) => load.status === 'delivered').length,
      cancelled: loads.filter((load) => load.status === 'cancelled').length,
    },
    requests: {
      pending: requests.filter((request) => request.status === 'pending').length,
      accepted: requests.filter((request) => request.status === 'accepted').length,
      rejected: requests.filter((request) => request.status === 'rejected').length,
      delivered: requests.filter((request) => request.status === 'delivered').length,
      cancelled: requests.filter((request) => request.status === 'cancelled').length,
    },
    stuck: {
      acceptedOnDepartedTrips: requests.filter((request) => {
        if (request.status !== 'accepted') return false
        const trip = tripById.get(request.tripId)
        if (!trip) return false
        return trip.status !== 'scheduled' || Date.parse(trip.departureTime) <= now
      }).length,
      tripsInProgressOver24h: trips.filter(
        (trip) =>
          trip.status === 'in_progress' &&
          now - Date.parse(trip.departureTime) > TRIP_OVERDUE_MS,
      ).length,
      lockedDeliveries: locked.size,
      openLoadsOlderThan7Days,
    },
    stats: corridorStats(trips, requests),
  }
}

// GET /admin/users
export async function users(query: AdminUsersQuery = {}): Promise<Paginated<AdminUser>> {
  await delay()
  requireAdmin()
  const filtered = readMockUsers()
    .filter((user) => !query.role || user.role === query.role)
    .filter((user) => query.isActive === undefined || user.isActive === query.isActive)
    .filter(
      (user) =>
        includes(user.name, query.q) ||
        includes(user.email, query.q) ||
        includes(user.phone, query.q),
    )
    .map(toAdminUser)
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}

// GET /admin/users/:id
export async function user(id: string): Promise<AdminUser> {
  await delay()
  requireAdmin()
  const found = readMockUsers().find((user) => user.id === id)
  if (!found) throw new AppError('المستخدم غير موجود', 'USER_NOT_FOUND', 404)
  return toAdminUser(found)
}

// PATCH /admin/users/:id/active
export async function setUserActive(
  id: string,
  payload: { isActive: boolean; reason: string },
): Promise<AdminUser> {
  await delay()
  const admin = requireAdmin()
  const users = readMockUsers()
  const index = users.findIndex((user) => user.id === id)
  if (index === -1) throw new AppError('المستخدم غير موجود', 'USER_NOT_FOUND', 404)

  const target = users[index]
  if (!payload.isActive && target.id === admin.id) {
    throw new AppError('لا يمكنك تعطيل حسابك الحالي', 'CANNOT_DISABLE_SELF', 409)
  }
  if (!payload.isActive && target.role === 'admin' && target.isActive) {
    const otherActiveAdmins = users.filter(
      (user) => user.role === 'admin' && user.isActive && user.id !== target.id,
    ).length
    if (otherActiveAdmins === 0) {
      throw new AppError('لا يمكن تعطيل آخر حساب مدير نشط', 'LAST_ADMIN', 409)
    }
  }

  const updated: MockUser = {
    ...target,
    isActive: payload.isActive,
    updatedAt: nowIso(),
  }
  const next = [...users]
  next[index] = updated
  writeMockUsers(next)

  appendAuditLog({
    adminId: admin.id,
    adminEmail: findUser(admin.id).email,
    action: payload.isActive ? 'user.enable' : 'user.disable',
    targetType: 'user',
    targetId: id,
    reason: payload.reason,
  })

  return toAdminUser(updated)
}

// GET /admin/trips
export async function trips(query: AdminTripsQuery = {}): Promise<Paginated<Trip>> {
  await delay()
  requireAdmin()
  const requests = readRequests()
  const filtered = readTrips()
    .filter((trip) => !query.status || trip.status === query.status)
    .filter((trip) => !query.driverId || trip.driverId === query.driverId)
    .filter((trip) =>
      !query.q || trip.stops.some((stop) => includes(stop.cityName, query.q)),
    )
    .map((trip) => toAdminTrip(trip, requests))
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}

// GET /admin/trips/:id
export async function trip(id: string): Promise<AdminTripDetail> {
  await delay()
  requireAdmin()
  const stored = findStoredTrip(readTrips(), id)
  const requests = readRequests()
  const tripRequests = requests
    .filter((request) => request.tripId === stored.id)
    .map(toAdminRequest)
    .sort(byCreatedDesc)
  return { ...toAdminTrip(stored, requests), requests: tripRequests }
}

// GET /admin/loads
export async function loads(query: AdminLoadsQuery = {}): Promise<Paginated<Load>> {
  await delay()
  requireAdmin()
  const filtered = readLoads()
    .filter((load) => !query.status || load.status === query.status)
    .filter((load) => !query.ownerId || load.ownerId === query.ownerId)
    .filter(
      (load) =>
        includes(load.productType, query.q) ||
        includes(load.notes, query.q) ||
        includes(load.pickupCityName, query.q) ||
        includes(load.dropoffCityName, query.q),
    )
    .map(toLoad)
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}

// GET /admin/loads/:id
export async function load(id: string): Promise<Load> {
  await delay()
  requireAdmin()
  return toLoad(findStoredLoad(readLoads(), id))
}

// GET /admin/requests
export async function requests(query: AdminRequestsQuery = {}): Promise<Paginated<Request>> {
  await delay()
  requireAdmin()
  const stored = readRequests()
  const locked = query.locked === true ? lockedRequestIds(stored) : null
  const filtered = stored
    .filter((request) => !query.status || request.status === query.status)
    .filter((request) => !query.tripId || request.tripId === query.tripId)
    .filter((request) => !query.loadId || request.loadId === query.loadId)
    .filter((request) => !locked || locked.has(request.id))
    .map(toAdminRequest)
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}

// GET /admin/requests/:id
export async function request(id: string): Promise<Request> {
  await delay()
  requireAdmin()
  return toAdminRequest(findStoredRequest(readRequests(), id))
}

// GET /admin/ratings
export async function ratings(query: AdminRatingsQuery = {}): Promise<Paginated<AdminRating>> {
  await delay()
  requireAdmin()
  const filtered = readRatings()
    .filter((rating) => !query.requestId || rating.requestId === query.requestId)
    .filter((rating) => !query.fromUserId || rating.raterId === query.fromUserId)
    .filter((rating) => !query.toUserId || rating.ratedUserId === query.toUserId)
    .map(toAdminRating)
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}

function toAdminRating(rating: StoredRating): AdminRating {
  const fromUser = findUser(rating.raterId)
  const toUser = findUser(rating.ratedUserId)
  return {
    id: rating.id,
    requestId: rating.requestId,
    fromUser: { id: fromUser.id, name: fromUser.name, role: fromUser.role },
    toUser: { id: toUser.id, name: toUser.name, role: toUser.role },
    score: rating.score,
    comment: rating.comment,
    createdAt: rating.createdAt,
  }
}

// GET /admin/audit-log
export async function auditLog(query: AdminAuditLogQuery = {}): Promise<Paginated<AuditLogEntry>> {
  await delay()
  requireAdmin()
  const filtered = readAuditLog()
    .filter((entry) => !query.action || entry.action === query.action)
    .filter((entry) => !query.adminId || entry.adminId === query.adminId)
    .sort(byCreatedDesc)
  return paginate(filtered, query.page, query.limit)
}
