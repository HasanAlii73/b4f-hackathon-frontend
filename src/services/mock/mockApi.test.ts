import { beforeEach, describe, expect, it, vi } from 'vitest'
import { COLLECTION_KEYS, setMockDelay } from './db'
import { setTokens } from '@/lib/tokenStorage'
import { mockApi } from './index'
import { readMockUsers } from './mockAuth'
import { corridorStats, SEED_REQUEST_IDS, SEED_TRIP_IDS } from './shared'

// in-memory localStorage stub (node has none)
function createMemoryStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => {
      map.delete(key)
    },
    setItem: (key: string, value: string) => {
      map.set(key, String(value))
    },
  }
}

const SHIPPER1 = '65f100000000000000000001'
const SHIPPER2 = '65f100000000000000000004'
const DRIVER1 = '65f100000000000000000002'
const DRIVER2 = '65f100000000000000000003'
const ADMIN = '65f100000000000000000005'

const CITY = {
  latakia: '65f200000000000000000000',
  jableh: '65f200000000000000000001',
  baniyas: '65f200000000000000000002',
  tartus: '65f200000000000000000003',
  homs: '65f200000000000000000004',
  damascus: '65f200000000000000000005',
} as const

const T1 = SEED_TRIP_IDS.corridor // Latakia -> Damascus, driver1, scheduled
const T2 = SEED_TRIP_IDS.returnTrip // Damascus -> Latakia, driver1, scheduled
const T3 = SEED_TRIP_IDS.short // Tartus -> Homs -> Damascus, driver2, cap 1200

function actAs(userId: string) {
  setTokens({ accessToken: `mock-access-${userId}`, refreshToken: `mock-refresh-${userId}` })
}

function futureIso(hours = 30) {
  return new Date(Date.now() + hours * 3_600_000).toISOString()
}

async function expectAppError(promise: Promise<unknown>, status: number, code?: string) {
  await expect(promise).rejects.toMatchObject({ status, ...(code ? { code } : {}) })
}

// creates a load as shipper1 and returns it
async function createLoad(overrides: Partial<Parameters<typeof mockApi.loads.create>[0]> = {}) {
  actAs(SHIPPER1)
  return mockApi.loads.create({
    productType: 'طماطم',
    weightKg: 100,
    pickupCityId: CITY.tartus,
    dropoffCityId: CITY.homs,
    readyTime: futureIso(26),
    ...overrides,
  })
}

// creates a request on `tripId` for a fresh load and returns it (shipper view)
async function createRequestOn(
  tripId: string,
  loadOverrides: Partial<Parameters<typeof mockApi.loads.create>[0]> = {},
) {
  const load = await createLoad(loadOverrides)
  return mockApi.requests.create({ loadId: load.id, tripId })
}

describe('mockApi request lifecycle', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage())
    setMockDelay(0)
  })

  it('cancels only an owned open load without an active request', async () => {
    const load = await createLoad()
    const cancelled = await mockApi.loads.cancel(load.id)
    expect(cancelled.status).toBe('cancelled')
    await expectAppError(mockApi.loads.cancel(load.id), 409, 'INVALID_STATUS_TRANSITION')

    const activeLoad = await createLoad()
    await mockApi.requests.create({ loadId: activeLoad.id, tripId: T3 })
    await expectAppError(mockApi.loads.cancel(activeLoad.id), 409, 'LOAD_HAS_ACTIVE_REQUEST')

    const anotherLoad = await createLoad()
    actAs(SHIPPER2)
    await expectAppError(mockApi.loads.cancel(anotherLoad.id), 403, 'LOAD_NOT_YOURS')
  })

  it('(a) pending requests do not reserve capacity, accepted ones do', async () => {
    const request = await createRequestOn(T3, { weightKg: 500 })
    actAs(DRIVER2)
    const before = await mockApi.trips.get(T3)
    expect(before.segments[0].remainingKg).toBe(1200)

    await mockApi.requests.respond(request.id, { status: 'accepted' })
    const after = await mockApi.trips.get(T3)
    expect(after.segments[0].remainingKg).toBe(700)
    expect(after.segments[0].usedKg).toBe(500)
  })

  it('lets shippers cancel pending requests and either party cancel eligible accepted requests', async () => {
    const pending = await createRequestOn(T3)
    const pendingCancelled = await mockApi.requests.cancel(pending.id)
    expect(pendingCancelled.status).toBe('cancelled')

    const acceptedByShipper = await createRequestOn(T1)
    actAs(DRIVER1)
    await mockApi.requests.respond(acceptedByShipper.id, { status: 'accepted' })
    actAs(SHIPPER1)
    const shipperCancelled = await mockApi.requests.cancel(acceptedByShipper.id)
    expect(shipperCancelled.status).toBe('cancelled')
    expect((await mockApi.loads.get(acceptedByShipper.loadId)).status).toBe('open')

    const acceptedByDriver = await createRequestOn(T3)
    actAs(DRIVER2)
    await mockApi.requests.respond(acceptedByDriver.id, { status: 'accepted' })
    const driverCancelled = await mockApi.requests.cancel(acceptedByDriver.id)
    expect(driverCancelled.status).toBe('cancelled')
    actAs(SHIPPER1)
    expect((await mockApi.loads.get(acceptedByDriver.loadId)).status).toBe('open')
  })

  it('rejects request cancellation by a non-party or after departure', async () => {
    const request = await createRequestOn(T3)
    actAs(SHIPPER2)
    await expectAppError(mockApi.requests.cancel(request.id), 403, 'LOAD_NOT_YOURS')

    actAs(DRIVER1)
    await expectAppError(mockApi.requests.cancel(request.id), 403, 'FORBIDDEN')

    actAs(DRIVER2)
    await mockApi.requests.respond(request.id, { status: 'accepted' })
    const storedTrips = JSON.parse(localStorage.getItem(COLLECTION_KEYS.trips) ?? '[]') as {
      id: string
      departureTime: string
    }[]
    const trip = storedTrips.find((candidate) => candidate.id === T3)
    if (!trip) throw new Error('Expected seeded trip to exist')
    trip.departureTime = new Date(Date.now() - 60_000).toISOString()
    localStorage.setItem(COLLECTION_KEYS.trips, JSON.stringify(storedTrips))

    actAs(SHIPPER1)
    await expectAppError(mockApi.requests.cancel(request.id), 409, 'INVALID_STATUS_TRANSITION')
  })

  it('(b) accept reveals the code and driver phone to the shipper only', async () => {
    const request = await createRequestOn(T3, { weightKg: 100 })
    actAs(DRIVER2)
    await mockApi.requests.respond(request.id, { status: 'accepted' })

    actAs(SHIPPER1)
    const forShipper = await mockApi.requests.get(request.id)
    expect(forShipper.deliveryCode).toMatch(/^\d{6}$/)
    expect(forShipper.driver.phone).not.toBeNull()

    actAs(DRIVER2)
    const forDriver = await mockApi.requests.get(request.id)
    expect(forDriver.deliveryCode).toBeNull()
    expect(forDriver.shipper.phone).not.toBeNull()
  })

  it('(c) wrong code fails, 5 wrong codes give 429, the right code delivers', async () => {
    // request A: wrong codes until rate limited
    const limited = await createRequestOn(T3, { weightKg: 100 })
    actAs(DRIVER2)
    await mockApi.requests.respond(limited.id, { status: 'accepted' })
    actAs(SHIPPER1)
    const codeA = (await mockApi.requests.get(limited.id)).deliveryCode!

    actAs(DRIVER2)
    for (let i = 0; i < 5; i += 1) {
      const wrong = codeA === '000000' ? '111111' : '000000'
      await expectAppError(
        mockApi.requests.deliver(limited.id, { deliveryCode: wrong }),
        400,
        'INVALID_DELIVERY_CODE',
      )
    }
    await expectAppError(mockApi.requests.deliver(limited.id, { deliveryCode: codeA }), 429)

    // request B on the outbound corridor leg: the right code delivers
    const ok = await createRequestOn(T1, {
      pickupCityId: CITY.baniyas,
      dropoffCityId: CITY.tartus,
      weightKg: 100,
    })
    actAs(DRIVER1)
    await mockApi.requests.respond(ok.id, { status: 'accepted' })
    actAs(SHIPPER1)
    const codeB = (await mockApi.requests.get(ok.id)).deliveryCode!
    actAs(DRIVER1)
    const delivered = await mockApi.requests.deliver(ok.id, { deliveryCode: codeB })
    expect(delivered.status).toBe('delivered')
    expect(delivered.deliveredAt).not.toBeNull()
  })

  it('lets both parties rate a delivered request once and returns each review per viewer', async () => {
    const request = await createRequestOn(T1, {
      pickupCityId: CITY.baniyas,
      dropoffCityId: CITY.tartus,
      weightKg: 100,
    })
    actAs(DRIVER1)
    await mockApi.requests.respond(request.id, { status: 'accepted' })
    actAs(SHIPPER1)
    const deliveryCode = (await mockApi.requests.get(request.id)).deliveryCode
    if (!deliveryCode) throw new Error('Expected the accepted request to have a delivery code')
    actAs(DRIVER1)
    await mockApi.requests.deliver(request.id, { deliveryCode })

    actAs(SHIPPER1)
    await mockApi.requests.rate(request.id, { score: 5, comment: 'تسليم ممتاز' })
    const shipperView = await mockApi.requests.get(request.id)
    expect(shipperView.myRating).toEqual({ score: 5, comment: 'تسليم ممتاز' })
    expect(shipperView.otherRating).toBeNull()
    expect(readMockUsers().find((user) => user.id === DRIVER1)).toMatchObject({
      ratingAvg: 4.6,
      ratingCount: 13,
    })
    await expectAppError(mockApi.requests.rate(request.id, { score: 4 }), 409, 'ALREADY_RATED')

    actAs(DRIVER1)
    await mockApi.requests.rate(request.id, { score: 4 })
    const driverView = await mockApi.requests.get(request.id)
    expect(driverView.myRating).toEqual({ score: 4, comment: null })
    expect(driverView.otherRating).toEqual({ score: 5, comment: 'تسليم ممتاز' })
    expect(readMockUsers().find((user) => user.id === SHIPPER1)).toMatchObject({
      ratingAvg: 4.7,
      ratingCount: 7,
    })
  })

  it('returns previously submitted reviews to both parties on delivered requests', async () => {
    actAs(SHIPPER2)
    const shipperView = await mockApi.requests.get(SEED_REQUEST_IDS.deliveredPotatoes)
    expect(shipperView.myRating?.score).toBe(5)
    expect(shipperView.otherRating?.score).toBe(4)

    actAs(DRIVER2)
    const driverView = await mockApi.requests.get(SEED_REQUEST_IDS.deliveredPotatoes)
    expect(driverView.myRating?.score).toBe(4)
    expect(driverView.otherRating?.score).toBe(5)
  })

  it('(d) a reversed-direction trip does not match', async () => {
    // Latakia -> Damascus load: T2 goes Damascus -> Latakia, so it must not match
    const load = await createLoad({
      pickupCityId: CITY.latakia,
      dropoffCityId: CITY.damascus,
      weightKg: 100,
      readyTime: futureIso(20),
    })
    const matches = await mockApi.loads.matches(load.id)
    expect(matches.length).toBeGreaterThan(0)
    expect(matches.some((match) => match.trip.id === T2)).toBe(false)
    expect(matches.some((match) => match.trip.id === T1)).toBe(true)
  })

  it('(e) a load on a full segment fails with CAPACITY_EXCEEDED', async () => {
    const first = await createRequestOn(T3, { weightKg: 1200 })
    actAs(DRIVER2)
    await mockApi.requests.respond(first.id, { status: 'accepted' })

    // a second load on the same now-full segment cannot even create a request
    const second = await createLoad({ weightKg: 100 })
    await expectAppError(
      mockApi.requests.create({ loadId: second.id, tripId: T3 }),
      409,
      'CAPACITY_EXCEEDED',
    )
  })

  it('(f) a second request on the same load fails with LOAD_HAS_ACTIVE_REQUEST', async () => {
    const load = await createLoad({ weightKg: 100 })
    await mockApi.requests.create({ loadId: load.id, tripId: T3 })
    await expectAppError(
      mockApi.requests.create({ loadId: load.id, tripId: T1 }),
      409,
      'LOAD_HAS_ACTIVE_REQUEST',
    )
  })

  it('(g) cancelling a trip with an accepted request fails', async () => {
    const request = await createRequestOn(T3, { weightKg: 100 })
    actAs(DRIVER2)
    await mockApi.requests.respond(request.id, { status: 'accepted' })
    await expectAppError(
      mockApi.trips.updateStatus(T3, { status: 'cancelled' }),
      409,
      'TRIP_HAS_ACCEPTED_REQUESTS',
    )
  })

  it('blocks trip completion until accepted requests are delivered and rejects pending ones', async () => {
    const accepted = await createRequestOn(T3, { weightKg: 100 })
    const pending = await createRequestOn(T3, { weightKg: 100 })
    actAs(DRIVER2)
    await mockApi.requests.respond(accepted.id, { status: 'accepted' })
    await mockApi.trips.updateStatus(T3, { status: 'in_progress' })
    await expectAppError(
      mockApi.trips.updateStatus(T3, { status: 'completed' }),
      409,
      'TRIP_HAS_UNDELIVERED_REQUESTS',
    )

    actAs(SHIPPER1)
    const deliveryCode = (await mockApi.requests.get(accepted.id)).deliveryCode
    if (!deliveryCode) throw new Error('Expected the accepted request to have a delivery code')
    actAs(DRIVER2)
    await mockApi.requests.deliver(accepted.id, { deliveryCode })
    expect((await mockApi.trips.updateStatus(T3, { status: 'completed' })).status).toBe('completed')

    actAs(SHIPPER1)
    expect((await mockApi.requests.get(pending.id)).status).toBe('rejected')
    expect((await mockApi.loads.get(pending.loadId)).status).toBe('open')
  })

  it('(h) matches are sorted by totalPrice then pickup time', async () => {
    const load = await createLoad({ weightKg: 800 })
    const matches = await mockApi.loads.matches(load.id)
    const tripIds = matches.map((match) => match.trip.id)
    // T1 (150/kg -> 120000) beats T3 (180/kg -> 144000) even though T3 picks up earlier
    expect(tripIds).toEqual([T1, T3])
    expect(matches[0].totalPrice).toBeLessThan(matches[1].totalPrice)
  })
})

describe('mockApi admin overview', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage())
    setMockDelay(0)
  })

  it('returns the contract example for admins and rejects other roles', async () => {
    actAs(ADMIN)
    await expect(mockApi.admin.overview()).resolves.toEqual({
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
    })

    actAs(SHIPPER1)
    await expectAppError(mockApi.admin.overview(), 403, 'FORBIDDEN')
  })

  it('returns null for corridor metrics before deliveries or trips start', () => {
    expect(corridorStats([], [])).toMatchObject({
      platformAvgCostPerKg: null,
      savingsPercent: null,
      avgOccupancyPercent: null,
    })
  })
})
