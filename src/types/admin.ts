import type {
  CorridorStats,
  Id,
  IsoDate,
  LoadStatus,
  Request,
  RequestStatus,
  Trip,
  TripStatus,
  UserRole,
} from './domain'

export type Paginated<T> = {
  items: T[]
  page: number
  limit: number
  total: number
}

export type AdminUser = {
  id: Id
  email: string
  role: UserRole
  name: string
  phone: string
  isActive: boolean
  ratingAvg: number | null
  ratingCount: number
  createdAt: IsoDate
  updatedAt: IsoDate
}

// GET /admin/trips/:id returns the trip with admin visibility plus every request on it.
export type AdminTripDetail = Trip & {
  requests: Request[]
}

export type AdminRatingUser = {
  id: Id
  name: string
  role: UserRole
}

export type AdminRating = {
  id: Id
  requestId: Id
  fromUser: AdminRatingUser
  toUser: AdminRatingUser
  score: number
  comment: string | null
  createdAt: IsoDate
}

export type AuditLogEntry = {
  id: Id
  adminId: Id
  adminEmail: string
  action: string
  targetType: string
  targetId: Id
  reason: string | null
  createdAt: IsoDate
}

export type AdminOverview = {
  users: {
    shipper: number
    driver: number
    admin: number
    disabled: number
  }
  trips: Record<TripStatus, number>
  loads: Record<LoadStatus, number>
  requests: Record<RequestStatus, number>
  stuck: {
    acceptedOnDepartedTrips: number
    tripsInProgressOver24h: number
    lockedDeliveries: number
    openLoadsOlderThan7Days: number
  }
  stats: CorridorStats
}

export type AdminUsersQuery = {
  role?: UserRole
  isActive?: boolean
  q?: string
  page?: number
  limit?: number
}

export type AdminTripsQuery = {
  status?: TripStatus
  driverId?: Id
  q?: string
  page?: number
  limit?: number
}

export type AdminLoadsQuery = {
  status?: LoadStatus
  ownerId?: Id
  q?: string
  page?: number
  limit?: number
}

export type AdminRequestsQuery = {
  status?: RequestStatus
  tripId?: Id
  loadId?: Id
  locked?: boolean
  page?: number
  limit?: number
}

export type AdminRatingsQuery = {
  requestId?: Id
  fromUserId?: Id
  toUserId?: Id
  page?: number
  limit?: number
}

export type AdminAuditLogQuery = {
  action?: string
  adminId?: Id
  page?: number
  limit?: number
}

export type AdminReasonPayload = {
  reason: string
}

export type AdminUserActivePayload = {
  isActive: boolean
  reason: string
}

export type AdminTripStatusPayload = {
  status: 'completed' | 'cancelled'
  reason: string
  forceCancelUndelivered?: boolean
}
