import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import { me as getAuthMe } from '@/services/authService'
import { http } from '@/services/http'
import { mockApi } from '@/services/mock'
import { getCorridorStats as getSharedCorridorStats } from '@/services/statsService'
import type {
  AdminAuditLogQuery,
  AdminLoadsQuery,
  AdminOverview,
  AdminRating,
  AdminRatingsQuery,
  AdminRequestsQuery,
  AdminTripDetail,
  AdminTripsQuery,
  AdminUser,
  AdminUserActivePayload,
  AdminUsersQuery,
  AuditLogEntry,
  Load,
  Me,
  Paginated,
  Request,
  Trip,
} from '@/types'
import { mockApi } from '@/services/mock'
import type { AdminOverview, CorridorStats, Me } from '@/types/domain'

export async function getOverview(): Promise<AdminOverview> {
  if (USE_MOCK) return mockApi.admin.overview()
  const response = await http.get<AdminOverview>('/admin/overview')
  return response.data
}

export type AdminCorridorStats = CorridorStats

// Reuses the existing corridor stats service (GET /stats/corridor) — not duplicated.
export async function getCorridorStats(): Promise<AdminCorridorStats> {
  return getSharedCorridorStats()
}

// Reuses authService.me (GET /auth/me) — mock handled by mockAuth.
export async function getMe(): Promise<Me> {
  return getAuthMe()
}

// GET /admin/overview
export async function getOverview(): Promise<AdminOverview> {
  if (USE_MOCK) return mockApi.admin.overview()
  const response = await http.get<AdminOverview>('/admin/overview')
  return response.data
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

// PATCH /admin/users/:id/active
export async function updateUserActive(id: string, payload: AdminUserActivePayload): Promise<AdminUser> {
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

// GET /admin/trips/:id
export async function getTrip(id: string): Promise<AdminTripDetail> {
  if (USE_MOCK) return mockApi.admin.trip(id)
  const response = await http.get<AdminTripDetail>(`/admin/trips/${id}`)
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

// GET /admin/requests
export async function listRequests(query: AdminRequestsQuery = {}): Promise<Paginated<Request>> {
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

// GET /admin/ratings
export async function listRatings(query: AdminRatingsQuery = {}): Promise<Paginated<AdminRating>> {
  if (USE_MOCK) return mockApi.admin.ratings(query)
  const response = await http.get<Paginated<AdminRating>>('/admin/ratings', { params: query })
  return response.data
}

// GET /admin/audit-log
export async function listAuditLog(query: AdminAuditLogQuery = {}): Promise<Paginated<AuditLogEntry>> {
  if (USE_MOCK) return mockApi.admin.auditLog(query)
  const response = await http.get<Paginated<AuditLogEntry>>('/admin/audit-log', { params: query })
  return response.data
}
