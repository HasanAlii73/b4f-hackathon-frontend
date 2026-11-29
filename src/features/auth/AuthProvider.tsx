import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { parseApiError } from '@/lib/errors'
import { clearTokens, getAccessToken, setTokens } from '@/lib/tokenStorage'
import * as authService from '@/services/authService'
import { setUnauthorizedHandler } from '@/services/http'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'

type AuthState = {
  user: User | null
  status: AuthStatus
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => ({
    user: null,
    status: getAccessToken() ? 'loading' : 'unauthenticated',
  }))

  useEffect(() => {
    if (!getAccessToken()) return
    let cancelled = false
    authService
      .me()
      .then((user) => {
        if (!cancelled) setState({ user, status: 'authenticated' })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        // keep the tokens on network/server errors so a reload can retry them
        if (parseApiError(error).status === 401) clearTokens()
        setState({ user: null, status: 'unauthenticated' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const endSession = useCallback(() => {
    clearTokens()
    setState({ user: null, status: 'unauthenticated' })
  }, [])

  const startSession = useCallback(({ accessToken, refreshToken, user }: AuthResponse) => {
    setTokens({ accessToken, refreshToken })
    setState({ user, status: 'authenticated' })
  }, [])

  const logout = useCallback(() => {
    authService.logout().catch(() => {
      // the session ends locally even if the server call fails
    })
    endSession()
  }, [endSession])

  const login = useCallback(
    async (payload: LoginPayload) => startSession(await authService.login(payload)),
    [startSession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => startSession(await authService.register(payload)),
    [startSession],
  )

  useEffect(() => {
    setUnauthorizedHandler(endSession)
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, register, logout }),
    [state, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
