// TODO: swap for shared src/types/logistics once Hasan merges
export type TruckType = 'open' | 'covered' | 'refrigerated'
export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'delivered' | 'cancelled'

export type City = {
  id: string
  name: string
  nameEn: string
  corridorOrder: number
}

export type UserSummary = {
  id: string
  name: string
  phone: string | null
  ratingAvg: number | null
  ratingCount: number
}

export type Truck = {
  id: string
  type: TruckType
  capacityKg: number
  plateNumber: string
}

export type Stop = {
  id: string
  order: number
  cityId: string
  cityName: string
  expectedTime: string
}

export type Segment = {
  fromOrder: number
  toOrder: number
  fromCityName: string
  toCityName: string
  usedKg: number
  remainingKg: number
}

export type Trip = {
  id: string
  status: TripStatus
  driver: UserSummary
  truck: Truck
  capacityKg: number
  pricePerKg: number
  stops: Stop[]
  segments: Segment[]
  originCityId: string
  destinationCityId: string
  departureTime: string
  returnOfTripId: string | null
  createdAt: string
  updatedAt: string
}

export type Rating = {
  score: number
  comment: string | null
}

export type Request = {
  id: string
  status: RequestStatus
  loadId: string
  tripId: string
  productType: string
  weightKg: number
  pickupStop: Stop
  dropoffStop: Stop
  pricePerKg: number
  totalPrice: number
  driver: UserSummary
  shipper: UserSummary
  deliveryCode: string | null
  acceptedAt: string | null
  deliveredAt: string | null
  myRating: Rating | null
  createdAt: string
  updatedAt: string
}

export type CorridorStats = {
  baselineCostPerKg: number
  platformAvgCostPerKg: number
  savingsPercent: number
  avgOccupancyPercent: number
  deliveredRequests: number
  deliveredKg: number
  returnTripsWithLoad: number
}

export type CreateTruckPayload = {
  type: TruckType
  capacityKg: number
  plateNumber: string
}

export type CreateTripStopPayload = {
  cityId: string
  expectedTime: string
}

export type CreateTripPayload = {
  truckId: string
  pricePerKg: number
  stops: CreateTripStopPayload[]
  returnOfTripId?: string | null
}

export type UpdateTripStatusPayload = {
  status: Exclude<TripStatus, 'scheduled'>
}

export type UpdateRequestStatusPayload = {
  status: 'accepted' | 'rejected'
}

export type DeliverRequestPayload = {
  deliveryCode: string
}

export type IncomingRequestsParams = {
  status?: RequestStatus
  tripId?: string
}
