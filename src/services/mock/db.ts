import type { City, Id } from '@/types/domain'

// Shared mock backend storage. Matching, capacity and price logic lives ONLY
// in src/services/mock/ (see shared.ts and the resource files); real services
// and UI never compute these.

export const COLLECTION_KEYS = {
  trucks: 'mock_trucks_v1',
  trips: 'mock_trips_v1',
  loads: 'mock_loads_v1',
  requests: 'mock_requests_v1',
  ratings: 'mock_ratings_v1',
  attempts: 'mock_attempts_v1',
  auditLog: 'mock_audit_log_v1',
} as const

const MOCK_DATA_KEYS = Object.values(COLLECTION_KEYS)

let delayMs = 600

export function setMockDelay(ms: number) {
  delayMs = ms
}

export function delay() {
  return new Promise<void>((resolve) => setTimeout(resolve, delayMs))
}

export function nowIso() {
  return new Date().toISOString()
}

export function newId(): Id {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function readCollection<T>(key: string, seed: () => T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as T[]
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // corrupted or unavailable storage, fall through to the seed
  }
  const seeded = seed()
  writeCollection(key, seeded)
  return seeded
}

export function writeCollection<T>(key: string, items: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // storage unavailable
  }
}

// removes every mock data key; users and tokens are kept so the session survives
export function resetMockDb() {
  try {
    for (const key of MOCK_DATA_KEYS) localStorage.removeItem(key)
  } catch {
    // storage unavailable
  }
}

// contract 5.2: the six corridor cities, fixed ids, sorted by corridorOrder
export const CITIES: City[] = [
  { id: '65f200000000000000000000', name: 'اللاذقية', nameEn: 'Latakia', corridorOrder: 0 },
  { id: '65f200000000000000000001', name: 'جبلة', nameEn: 'Jableh', corridorOrder: 1 },
  { id: '65f200000000000000000002', name: 'بانياس', nameEn: 'Baniyas', corridorOrder: 2 },
  { id: '65f200000000000000000003', name: 'طرطوس', nameEn: 'Tartus', corridorOrder: 3 },
  { id: '65f200000000000000000004', name: 'حمص', nameEn: 'Homs', corridorOrder: 4 },
  { id: '65f200000000000000000005', name: 'دمشق', nameEn: 'Damascus', corridorOrder: 5 },
]

export const CITY_BY_ID = new Map(CITIES.map((city) => [city.id, city]))
