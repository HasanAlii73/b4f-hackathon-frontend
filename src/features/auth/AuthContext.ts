import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, User } from '@/types/auth'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type AuthNotice = {
  message: string
  canRetry: boolean
}

export type AuthContextValue = {
  user: User | null
  status: AuthStatus
  authNotice: AuthNotice | null
  clearAuthNotice: () => void
  retrySessionCheck: () => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
