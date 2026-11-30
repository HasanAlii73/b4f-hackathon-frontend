import { AppError } from '@/lib/errors'
import { getAccessToken } from '@/lib/tokenStorage'
import type { User } from '@/types/auth'
import {
  REGISTERABLE_ROLES,
  type IsoDate,
  type LoginPayload,
  type Me,
  type RegisterPayload,
  type TokenPair,
} from '@/types/domain'

export type MockUser = User & {
  password: string
  ratingAvg: number | null
  ratingCount: number
  isActive: boolean
  createdAt: IsoDate
  updatedAt: IsoDate
}

export const DEMO_PASSWORD = 'Demo@1234567'
const FALLBACK_USER_DATE: IsoDate = '2026-01-01T00:00:00.000Z'

const USERS_KEY = 'mock_users_v3'
const ACCESS_PREFIX = 'mock-access-'
const REFRESH_PREFIX = 'mock-refresh-'
const LATENCY_MS = 600

const seedUsers: MockUser[] = [
  {
    id: '65f100000000000000000001',
    role: 'shipper',
    name: 'خالد المزارع',
    email: 'shipper@example.com',
    phone: '+963944000001',
    password: DEMO_PASSWORD,
    ratingAvg: 4.8,
    ratingCount: 6,
    isActive: true,
    createdAt: FALLBACK_USER_DATE,
    updatedAt: FALLBACK_USER_DATE,
  },
  {
    id: '65f100000000000000000002',
    role: 'driver',
    name: 'محمد الحسن',
    email: 'driver@example.com',
    phone: '+963944000002',
    password: DEMO_PASSWORD,
    ratingAvg: 4.6,
    ratingCount: 12,
    isActive: true,
    createdAt: FALLBACK_USER_DATE,
    updatedAt: FALLBACK_USER_DATE,
  },
  {
    id: '65f100000000000000000003',
    role: 'driver',
    name: 'أحمد علي',
    email: 'driver2@example.com',
    phone: '+963944000003',
    password: DEMO_PASSWORD,
    ratingAvg: null,
    ratingCount: 0,
    isActive: true,
    createdAt: FALLBACK_USER_DATE,
    updatedAt: FALLBACK_USER_DATE,
  },
  {
    id: '65f100000000000000000004',
    role: 'shipper',
    name: 'سامر التاجر',
    email: 'shipper2@example.com',
    phone: '+963944000004',
    password: DEMO_PASSWORD,
    ratingAvg: null,
    ratingCount: 0,
    isActive: true,
    createdAt: FALLBACK_USER_DATE,
    updatedAt: FALLBACK_USER_DATE,
  },
  {
    id: '65f100000000000000000005',
    role: 'admin',
    name: 'مدير النظام',
    email: 'admin@example.com',
    phone: '+963944000005',
    password: DEMO_PASSWORD,
    ratingAvg: null,
    ratingCount: 0,
    isActive: true,
    createdAt: FALLBACK_USER_DATE,
    updatedAt: FALLBACK_USER_DATE,
  },
]

function delay() {
  return new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS))
}

export function writeMockUsers(users: MockUser[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // storage unavailable
  }
}

function normalizeMockUser(user: MockUser): MockUser {
  return {
    ...user,
    isActive: user.isActive ?? true,
    createdAt: user.createdAt ?? FALLBACK_USER_DATE,
    updatedAt: user.updatedAt ?? FALLBACK_USER_DATE,
  }
}

// exported for the shared mock backend (ratings, user summaries, admin reads)
export function readMockUsers(): MockUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as MockUser[]
      if (Array.isArray(parsed)) {
        const normalized = parsed.map(normalizeMockUser)
        writeMockUsers(normalized)
        return normalized
      }
    }
  } catch {
    // corrupted or unavailable storage, fall back to the seed
  }
  writeMockUsers(seedUsers)
  return seedUsers
}

function createId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function findUserByToken(token: string | null, prefix: string): MockUser | undefined {
  if (!token?.startsWith(prefix)) return undefined
  const id = token.slice(prefix.length)
  return readMockUsers().find((candidate) => candidate.id === id)
}

function toUser({ id, email, role, name, phone }: MockUser): User {
  return { id, email, role, name, phone }
}

function toMe(user: MockUser): Me {
  return { ...toUser(user), ratingAvg: user.ratingAvg, ratingCount: user.ratingCount }
}

function toTokenPair(user: MockUser): TokenPair {
  return {
    accessToken: `${ACCESS_PREFIX}${user.id}`,
    refreshToken: `${REFRESH_PREFIX}${user.id}`,
    tokenType: 'Bearer',
    expiresIn: 900,
    refreshExpiresIn: 604800,
    user: toUser(user),
  }
}

export function requireMockUser(): User {
  const user = findUserByToken(getAccessToken(), ACCESS_PREFIX)
  if (!user) throw new AppError('غير مصرح', undefined, 401)
  if (!user.isActive) throw new AppError('تم تعطيل هذا الحساب', 'ACCOUNT_DISABLED', 403)
  return toUser(user)
}

export async function login({ email, password }: LoginPayload): Promise<TokenPair> {
  await delay()
  const user = readMockUsers().find(
    (candidate) =>
      normalizeEmail(candidate.email) === normalizeEmail(email) && candidate.password === password,
  )
  if (!user) throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة', undefined, 401)
  if (!user.isActive) throw new AppError('تم تعطيل هذا الحساب', 'ACCOUNT_DISABLED', 403)
  return toTokenPair(user)
}

export async function register({
  email,
  password,
  name,
  phone,
  role,
}: RegisterPayload): Promise<TokenPair> {
  await delay()
  if (!REGISTERABLE_ROLES.includes(role)) {
    throw new AppError('نوع الحساب غير صالح', undefined, 400)
  }
  const users = readMockUsers()
  if (users.some((candidate) => normalizeEmail(candidate.email) === normalizeEmail(email))) {
    throw new AppError('هذا البريد الإلكتروني مسجل مسبقًا', 'EMAIL_TAKEN', 409)
  }
  const timestamp = new Date().toISOString()
  const user: MockUser = {
    id: createId(),
    email: email.trim(),
    password,
    name,
    phone,
    role,
    ratingAvg: null,
    ratingCount: 0,
    isActive: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
  writeMockUsers([...users, user])
  return toTokenPair(user)
}

export async function refresh(refreshToken: string): Promise<TokenPair> {
  await delay()
  const user = findUserByToken(refreshToken, REFRESH_PREFIX)
  if (!user) throw new AppError('انتهت الجلسة', undefined, 401)
  if (!user.isActive) throw new AppError('تم تعطيل هذا الحساب', 'ACCOUNT_DISABLED', 403)
  return toTokenPair(user)
}

export async function logout(refreshToken: string): Promise<void> {
  await delay()
  if (!findUserByToken(refreshToken, REFRESH_PREFIX)) {
    throw new AppError('انتهت الجلسة', undefined, 401)
  }
}

export async function me(): Promise<Me> {
  await delay()
  const user = findUserByToken(getAccessToken(), ACCESS_PREFIX)
  if (!user) throw new AppError('غير مصرح', undefined, 401)
  if (!user.isActive) throw new AppError('تم تعطيل هذا الحساب', 'ACCOUNT_DISABLED', 403)
  return toMe(user)
}
