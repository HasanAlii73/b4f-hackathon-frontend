import { USE_MOCK } from '@/lib/constants'
import { AppError } from '@/lib/errors'
import { getAccessToken, getRefreshToken, setTokens } from '@/lib/tokenStorage'
import { http, setRefreshHandler } from '@/services/http'
import * as mockAuth from '@/services/mock/mockAuth'
import type { LoginPayload, Me, RegisterPayload, TokenPair } from '@/types/domain'

// ASSUMPTION: confirm with backend. The contract does not define the request bodies of
// POST /auth/refresh and POST /auth/logout; both are assumed to be { refreshToken }.
function refreshTokenBody(refreshToken: string) {
  return { refreshToken }
}

export async function login({ email, password }: LoginPayload): Promise<TokenPair> {
  if (USE_MOCK) return mockAuth.login({ email, password })
  const response = await http.post<TokenPair>('/auth/login', { email, password })
  return response.data
}

// the backend rejects unknown fields, so only the contract's fields are sent
export async function register({
  email,
  password,
  name,
  phone,
  role,
}: RegisterPayload): Promise<TokenPair> {
  const payload: RegisterPayload = { email, password, name, phone, role }
  if (USE_MOCK) return mockAuth.register(payload)
  const response = await http.post<TokenPair>('/auth/register', payload)
  return response.data
}

export async function refresh(): Promise<TokenPair> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new AppError('انتهت الجلسة', undefined, 401)
  const pair = USE_MOCK
    ? await mockAuth.refresh(refreshToken)
    : (await http.post<TokenPair>('/auth/refresh', refreshTokenBody(refreshToken))).data
  setTokens(pair)
  return pair
}

// reads the tokens synchronously, so the caller may clear them right after calling this
export async function logout(): Promise<void> {
  const accessToken = getAccessToken()
  const refreshToken = getRefreshToken()
  if (!refreshToken) return
  if (USE_MOCK) return mockAuth.logout(refreshToken)
  await http.post('/auth/logout', refreshTokenBody(refreshToken), {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  })
}

export async function me(): Promise<Me> {
  if (USE_MOCK) return mockAuth.me()
  const response = await http.get<Me>('/auth/me')
  return response.data
}

setRefreshHandler(refresh)
