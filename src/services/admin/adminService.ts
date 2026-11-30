import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { mockApi } from '@/services/mock'
import { getCorridorStats as getSharedCorridorStats } from '@/services/statsService'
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
  CorridorStats,
  Load,
  Paginated,
  Request,
  Trip,
} from '@/types'

// GET /admin/overview
export async function getOverview(): Promise<AdminOverview> {
  if (USE_MOCK) return mockApi.admin.overview()
  const response = await http.get<AdminOverview>('/admin/overview')
  return response.data
}

export type AdminCorridorStats = CorridorStats

// GET /stats/corridor — shared with the pitch stats screen (contract 5.8)
export async function getCorridorStats(): Promise<AdminCorridorStats> {
  return getSharedCorridorStats()
}

// GET /admin/users
export async function listUsers(query: AdminUsersQuery = {}): Promise<Paginated<AdminUser>> {
  if (USE_MOCK) return mockApi.admin.users(query)
  const response = await http.get<Paginated<AdminUser>>('/admin/users', { params: query })
  return response.data
}

// GET /admin/users/:id
export async function getUser(id: string): Promise<AdminUser> {
  if (USE_MOCK) return mockApi.admin.user(id)
  const response = await http.get<AdminUser>(`/admin/users/${id}`)
  return response.data
}

// PATCH /admin/users/:id/active — body { isActive, reason }
export async function updateUserActive(
  id: string,
  payload: AdminUserActivePayload,
): Promise<AdminUser> {
  if (USE_MOCK) return mockApi.admin.setUserActive(id, payload)
  const response = await http.patch<AdminUser>(`/admin/users/${id}/active`, payload)
  return response.data
}

// GET /admin/trips
export async function listTrips(query: AdminTripsQuery = {}): Promise<Paginated<Trip>> {
  if (USE_MOCK) return mockApi.admin.trips(query)
  const response = await http.get<Paginated<Trip>>('/admin/trips', { params: query })
  return response.data
}

// GET /admin/trips/:id — trip plus every request on it
export async function getTrip(id: string): Promise<AdminTripDetail> {
  if (USE_MOCK) return mockApi.admin.trip(id)
  const response = await http.get<AdminTripDetail>(`/admin/trips/${id}`)
  return response.data
}

// PATCH /admin/trips/:id/status — body { status, reason, forceCancelUndelivered? }
export async function updateTripStatus(
  id: string,
  payload: AdminTripStatusPayload,
): Promise<Trip> {
  if (USE_MOCK) return mockApi.admin.setTripStatus(id, payload)
  const response = await http.patch<Trip>(`/admin/trips/${id}/status`, payload)
  return response.data
}

// GET /admin/loads
export async function listLoads(query: AdminLoadsQuery = {}): Promise<Paginated<Load>> {
  if (USE_MOCK) return mockApi.admin.loads(query)
  const response = await http.get<Paginated<Load>>('/admin/loads', { params: query })
  return response.data
}

// GET /admin/loads/:id
export async function getLoad(id: string): Promise<Load> {
  if (USE_MOCK) return mockApi.admin.load(id)
  const response = await http.get<Load>(`/admin/loads/${id}`)
  return response.data
}

// POST /admin/loads/:id/cancel — body { reason }
export async function cancelLoad(id: string, payload: AdminReasonPayload): Promise<Load> {
  if (USE_MOCK) return mockApi.admin.cancelLoad(id, payload)
  const response = await http.post<Load>(`/admin/loads/${id}/cancel`, payload)
  return response.data
}

// GET /admin/requests
export async function listRequests(
  query: AdminRequestsQuery = {},
): Promise<Paginated<Request>> {
  if (USE_MOCK) return mockApi.admin.requests(query)
  const response = await http.get<Paginated<Request>>('/admin/requests', { params: query })
  return response.data
}

// GET /admin/requests/:id
export async function getRequest(id: string): Promise<Request> {
  if (USE_MOCK) return mockApi.admin.request(id)
  const response = await http.get<Request>(`/admin/requests/${id}`)
  return response.data
}

// POST /admin/requests/:id/cancel — body { reason }
export async function cancelRequest(id: string, payload: AdminReasonPayload): Promise<Request> {
  if (USE_MOCK) return mockApi.admin.cancelRequest(id, payload)
  const response = await http.post<Request>(`/admin/requests/${id}/cancel`, payload)
  return response.data
}

// POST /admin/requests/:id/reset-delivery-attempts — body { reason }
export async function resetDeliveryAttempts(
  id: string,
  payload: AdminReasonPayload,
): Promise<Request> {
  if (USE_MOCK) return mockApi.admin.resetDeliveryAttempts(id, payload)
  const response = await http.post<Request>(`/admin/requests/${id}/reset-delivery-attempts`, payload)
  return response.data
}

// GET /admin/ratings
export async function listRatings(query: AdminRatingsQuery = {}): Promise<Paginated<AdminRating>> {
  if (USE_MOCK) return mockApi.admin.ratings(query)
  const response = await http.get<Paginated<AdminRating>>('/admin/ratings', { params: query })
  return response.data
}

// DELETE /admin/ratings/:id — JSON body { reason }, answers 204
export async function deleteRating(id: string, payload: AdminReasonPayload): Promise<void> {
  if (USE_MOCK) return mockApi.admin.deleteRating(id, payload)
  await http.delete(`/admin/ratings/${id}`, { data: payload })
}

// GET /admin/audit-log
export async function listAuditLog(
  query: AdminAuditLogQuery = {},
): Promise<Paginated<AuditLogEntry>> {
  if (USE_MOCK) return mockApi.admin.auditLog(query)
  const response = await http.get<Paginated<AuditLogEntry>>('/admin/audit-log', { params: query })
  return response.data
}
