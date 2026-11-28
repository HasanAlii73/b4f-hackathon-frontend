import { AppError } from '@/lib/errors'
import { getToken } from '@/lib/tokenStorage'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth'

type MockUser = User & { password: string }

const USERS_KEY = 'mock_users'
const TOKEN_PREFIX = 'mock-token-'
const LATENCY_MS = 600

const seedUsers: MockUser[] = [
  { id: '1', name: 'مدير النظام', email: 'admin@example.com', password: '123456', role: 'admin' },
  { id: '2', name: 'مستخدم تجريبي', email: 'user@example.com', password: '123456', role: 'user' },
]

function delay() {
  return new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS))
}

function writeUsers(users: MockUser[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // storage unavailable
  }
}

function readUsers(): MockUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) return JSON.parse(raw) as MockUser[]
  } catch {
    // corrupted or unavailable storage, fall back to the seed
  }
  writeUsers(seedUsers)
  return seedUsers
}

function toUser({ id, name, email, role }: MockUser): User {
  return { id, name, email, role }
}

function toAuthResponse(user: MockUser): AuthResponse {
  return { accessToken: `${TOKEN_PREFIX}${user.id}`, user: toUser(user) }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export async function login({ email, password }: LoginPayload): Promise<AuthResponse> {
  await delay()
  const user = readUsers().find(
    (candidate) =>
      normalizeEmail(candidate.email) === normalizeEmail(email) && candidate.password === password,
  )
  if (!user) throw new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
  return toAuthResponse(user)
}

export async function register({ name, email, password }: RegisterPayload): Promise<AuthResponse> {
  await delay()
  const users = readUsers()
  if (users.some((candidate) => normalizeEmail(candidate.email) === normalizeEmail(email))) {
    throw new AppError('هذا البريد الإلكتروني مسجل مسبقًا')
  }
  const user: MockUser = { id: String(Date.now()), name, email, password, role: 'user' }
  writeUsers([...users, user])
  return toAuthResponse(user)
}

export async function getMe(): Promise<User> {
  await delay()
  const token = getToken()
  const id = token?.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null
  const user = id ? readUsers().find((candidate) => candidate.id === id) : undefined
  if (!user) throw new AppError('المستخدم غير موجود')
  return toUser(user)
}
