import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ERROR_MESSAGES } from '@/lib/errorMessages'
import { getErrorMessage, parseApiError } from '@/lib/errors'
import { clearTokens, getAccessToken, setTokens } from '@/lib/tokenStorage'
import * as authService from '@/services/authService'
import { setUnauthorizedHandler, type UnauthorizedReason } from '@/services/http'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth'
<<<<<<< HEAD
import { AuthContext, type AuthContextValue, type AuthNotice, type AuthStatus } from './AuthContext'
=======
import {
  AuthContext,
  type AuthContextValue,
  type AuthNotice,
  type AuthStatus,
} from './AuthContext'
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6

type AuthState = {
  user: User | null
  status: AuthStatus
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null)
  const [state, setState] = useState<AuthState>(() => ({
    user: null,
    status: getAccessToken() ? 'loading' : 'unauthenticated',
  }))

  const endSession = useCallback((reason?: UnauthorizedReason) => {
    clearTokens()
    setState({ user: null, status: 'unauthenticated' })
    setAuthNotice(
      reason === 'account-disabled'
        ? { message: ERROR_MESSAGES.ACCOUNT_DISABLED, canRetry: false }
        : null,
    )
  }, [])

  const handleSessionCheckError = useCallback((error: unknown) => {
    const { code, status } = parseApiError(error)
    if (status === 401 || code === 'ACCOUNT_DISABLED') clearTokens()
    if (code === 'ACCOUNT_DISABLED') {
      setAuthNotice({ message: ERROR_MESSAGES.ACCOUNT_DISABLED, canRetry: false })
    } else if (status !== 401) {
      setAuthNotice({
        message: getErrorMessage(error),
        canRetry: status === null || status === 408 || status === 429 || status >= 500,
      })
    }
    setState({ user: null, status: 'unauthenticated' })
  }, [])

  useEffect(() => {
    if (!getAccessToken()) return
    let cancelled = false
    authService
      .me()
      .then((user) => {
        if (!cancelled) setState({ user, status: 'authenticated' })
      })
      .catch((error: unknown) => {
        if (!cancelled) handleSessionCheckError(error)
      })
    return () => {
      cancelled = true
    }
  }, [handleSessionCheckError])

  const clearAuthNotice = useCallback(() => setAuthNotice(null), [])

  const retrySessionCheck = useCallback(async () => {
    if (!getAccessToken()) return
    setState({ user: null, status: 'loading' })
    setAuthNotice(null)
    try {
      const user = await authService.me()
      setState({ user, status: 'authenticated' })
    } catch (error) {
      handleSessionCheckError(error)
    }
  }, [handleSessionCheckError])

  const startSession = useCallback(({ accessToken, refreshToken, user }: AuthResponse) => {
    setTokens({ accessToken, refreshToken })
    setAuthNotice(null)
    setState({ user, status: 'authenticated' })
  }, [])

  const logout = useCallback(() => {
    authService.logout().catch(() => {
      // the session ends locally even if the server call fails
    })
    endSession()
  }, [endSession])

  const login = useCallback(
    async (payload: LoginPayload) => {
      clearAuthNotice()
      startSession(await authService.login(payload))
    },
    [clearAuthNotice, startSession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      clearAuthNotice()
      startSession(await authService.register(payload))
    },
    [clearAuthNotice, startSession],
  )

  useEffect(() => {
    setUnauthorizedHandler(endSession)
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      authNotice,
      clearAuthNotice,
      retrySessionCheck,
      login,
      register,
      logout,
    }),
    [state, authNotice, clearAuthNotice, retrySessionCheck, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
