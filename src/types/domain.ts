export type Id = string
export type IsoDate = string

export const USER_ROLES = ['admin', 'shipper', 'driver'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const REGISTERABLE_ROLES = ['shipper', 'driver'] as const
export type RegisterRole = (typeof REGISTERABLE_ROLES)[number]

export const TRUCK_TYPES = ['open', 'covered', 'refrigerated'] as const
export type TruckType = (typeof TRUCK_TYPES)[number]

export const TRIP_STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'] as const
export type TripStatus = (typeof TRIP_STATUSES)[number]

export const LOAD_STATUSES = ['open', 'matched', 'delivered', 'cancelled'] as const
export type LoadStatus = (typeof LOAD_STATUSES)[number]

export const REQUEST_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'delivered',
  'cancelled',
] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

// Entities

export type UserSummary = {
  id: Id
  name: string
  /** null unless the request is accepted or delivered */
  phone: string | null
  ratingAvg: number | null
  ratingCount: number
}

export type City = {
  id: Id
  name: string
  nameEn: string
  corridorOrder: number
}

export type Stop = {
  id: Id
  order: number
  cityId: Id
  cityName: string
  expectedTime: IsoDate
}

export type Segment = {
  fromOrder: number
  toOrder: number
  fromCityName: string
  toCityName: string
  usedKg: number
  remainingKg: number
}

export type Truck = {
  id: Id
  type: TruckType
  capacityKg: number
  plateNumber: string
}

export type Trip = {
  id: Id
  status: TripStatus
  driver: UserSummary
  truck: Truck
  capacityKg: number
  pricePerKg: number
  stops: Stop[]
  segments: Segment[]
  originCityId: Id
  destinationCityId: Id
  departureTime: IsoDate
  returnOfTripId: Id | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

export type Load = {
  id: Id
  status: LoadStatus
  owner: UserSummary
  productType: string
  weightKg: number
  pickupCityId: Id
  pickupCityName: string
  dropoffCityId: Id
  dropoffCityName: string
  readyTime: IsoDate
  notes?: string | null
  activeRequestId: Id | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

export type MyRating = {
  score: number
  comment?: string | null
}

export type Request = {
  id: Id
  status: RequestStatus
  loadId: Id
  tripId: Id
  productType: string
  weightKg: number
  pickupStop: Stop
  dropoffStop: Stop
  pricePerKg: number
  totalPrice: number
  driver: UserSummary
  shipper: UserSummary
  /** shipper only, only while accepted; never returned to drivers */
  deliveryCode: string | null
  acceptedAt: IsoDate | null
  deliveredAt: IsoDate | null
  myRating: MyRating | null
  otherRating: MyRating | null
  createdAt: IsoDate
  updatedAt: IsoDate
}

export type Match = {
  trip: Trip
  pickupStop: Stop
  dropoffStop: Stop
  remainingCapacityKg: number
  pricePerKg: number
  totalPrice: number
  isReturnTrip: boolean
}

export type CorridorStats = {
  baselineCostPerKg: number
  platformAvgCostPerKg: number | null
  savingsPercent: number | null
  avgOccupancyPercent: number | null
  deliveredRequests: number
  deliveredKg: number
  returnTripsWithLoad: number
}

export type AdminOverview = {
  users: Record<UserRole, number> & { disabled: number }
  trips: Record<TripStatus, number>
  loads: Record<LoadStatus, number>
  requests: Record<RequestStatus, number>
  stuck: {
    acceptedOnDepartedTrips: number
    tripsInProgressOver24h: number
    lockedDeliveries: number
    openLoadsOlderThan7Days: number
  }
  stats: Pick<CorridorStats, 'baselineCostPerKg' | 'platformAvgCostPerKg'>
}

export type RatingResponse = {
  id: Id
  requestId: Id
  score: number
  comment?: string | null
  createdAt: IsoDate
}

// Auth

export type AuthUser = {
  id: Id
  email: string
  role: UserRole
  name: string
  phone: string
}

export type TokenPair = {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  refreshExpiresIn: number
  user: AuthUser
}

export type Me = {
  id: Id
  email: string
  role: UserRole
  name: string
  phone: string
  ratingAvg: number | null
  ratingCount: number
}

export type LoginPayload = {
  email: string
  password: string
}

// exactly these fields: the backend rejects unknown fields
export type RegisterPayload = {
  email: string
  password: string
  name: string
  phone: string
  role: RegisterRole
}

// Request payloads

export type CreateTruckPayload = {
  type: TruckType
  capacityKg: number
  plateNumber: string
}

export type TripStopInput = {
  cityId: Id
  expectedTime: IsoDate
}

export type CreateTripPayload = {
  truckId: Id
  pricePerKg: number
  stops: TripStopInput[]
  returnOfTripId: Id | null
}

export type UpdateTripStatusPayload = {
  status: TripStatus
}

export type CreateLoadPayload = {
  productType: string
  weightKg: number
  pickupCityId: Id
  dropoffCityId: Id
  readyTime: IsoDate
  notes?: string
}

export type CreateRequestPayload = {
  loadId: Id
  tripId: Id
}

export type UpdateRequestPayload = {
  status: 'accepted' | 'rejected'
}

export type DeliverPayload = {
  deliveryCode: string
}

export type CreateRatingPayload = {
  score: number
  comment?: string
}

// Queries

export type TripsQuery = {
  status?: TripStatus
}

export type LoadsQuery = {
  status?: LoadStatus
}

export type MyRequestsQuery = {
  status?: RequestStatus
}

export type IncomingRequestsQuery = {
  status?: RequestStatus
  tripId?: Id
}

// Errors

export type ErrorCode =
  | 'EMAIL_TAKEN'
  | 'TRUCK_NOT_YOURS'
  | 'TRUCK_NOT_FOUND'
  | 'INVALID_RETURN_TRIP'
  | 'INVALID_STATUS_TRANSITION'
  | 'TRIP_HAS_ACCEPTED_REQUESTS'
  | 'TRIP_HAS_UNDELIVERED_REQUESTS'
  | 'FORBIDDEN'
  | 'LOAD_NOT_OPEN'
  | 'LOAD_NOT_YOURS'
  | 'LOAD_NOT_FOUND'
  | 'TRIP_NOT_FOUND'
  | 'LOAD_HAS_ACTIVE_REQUEST'
  | 'TRIP_NOT_MATCHING'
  | 'CAPACITY_EXCEEDED'
  | 'INVALID_DELIVERY_CODE'
  | 'NOT_DELIVERED'
  | 'ALREADY_RATED'
  | 'ACCOUNT_DISABLED'
  | 'USER_NOT_FOUND'
  | 'CANNOT_DISABLE_SELF'
  | 'LAST_ADMIN'
  | 'REQUEST_NOT_FOUND'
  | 'RATING_NOT_FOUND'
  | 'REQUEST_TIMEOUT'

export type ApiError = {
  statusCode: number
  error: string
  code?: ErrorCode
  message: string | string[]
  timestamp?: string
  path?: string
}
