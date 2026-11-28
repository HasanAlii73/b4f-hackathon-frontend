import { USE_MOCK } from '@/lib/constants'
import { http } from '@/services/http'
import * as mockAuth from '@/services/mock/mockAuth'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth'

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  if (USE_MOCK) return mockAuth.login(payload)
  const response = await http.post<AuthResponse>('/auth/login', payload)
  return response.data
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  if (USE_MOCK) return mockAuth.register(payload)
  const response = await http.post<AuthResponse>('/auth/register', payload)
  return response.data
}

export async function getMe(): Promise<User> {
  if (USE_MOCK) return mockAuth.getMe()
  const response = await http.get<User>('/auth/me')
  return response.data
}
