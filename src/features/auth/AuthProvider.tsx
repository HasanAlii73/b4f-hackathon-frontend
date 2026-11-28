import { isAxiosError } from 'axios'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AppError } from '@/lib/errors'
import { clearToken, getToken, setToken } from '@/lib/tokenStorage'
import * as authService from '@/services/authService'
import { setUnauthorizedHandler } from '@/services/http'
import type { LoginPayload, RegisterPayload, User } from '@/types/auth'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'

type AuthState = {
  user: User | null
  status: AuthStatus
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => ({
    user: null,
    status: getToken() ? 'loading' : 'unauthenticated',
  }))

  useEffect(() => {
    if (!getToken()) return
    let cancelled = false
    authService
      .getMe()
      .then((user) => {
        if (!cancelled) setState({ user, status: 'authenticated' })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const invalidToken =
          (isAxiosError(error) && error.response?.status === 401) || error instanceof AppError
        // keep the token on network/server errors so a reload can retry it
        if (invalidToken) clearToken()
        setState({ user: null, status: 'unauthenticated' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setState({ user: null, status: 'unauthenticated' })
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const { accessToken, user } = await authService.login(payload)
    setToken(accessToken)
    setState({ user, status: 'authenticated' })
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const { accessToken, user } = await authService.register(payload)
    setToken(accessToken)
    setState({ user, status: 'authenticated' })
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, register, logout }),
    [state, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
