import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearTokens, getAccessToken } from '@/lib/tokenStorage'

const configuredApiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
<<<<<<< HEAD
const API_URL = configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`
=======
const API_URL = configuredApiUrl.endsWith('/api')
  ? configuredApiUrl
  : `${configuredApiUrl}/api`
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
const NO_REFRESH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }
export type UnauthorizedReason = 'account-disabled'

let unauthorizedHandler: ((reason?: UnauthorizedReason) => void) | null = null
let refreshHandler: (() => Promise<unknown>) | null = null
let refreshPromise: Promise<unknown> | null = null

export function setUnauthorizedHandler(fn: ((reason?: UnauthorizedReason) => void) | null) {
  unauthorizedHandler = fn
}

export function setRefreshHandler(fn: (() => Promise<unknown>) | null) {
  refreshHandler = fn
}

export const http = axios.create({
  baseURL: API_URL,
})

export async function postIdempotent<T>(url: string, payload: unknown): Promise<T> {
  const idempotencyKey = crypto.randomUUID()
  const config = { headers: { 'Idempotency-Key': idempotencyKey } }

  try {
    return (await http.post<T>(url, payload, config)).data
  } catch (error) {
    if (!isAxiosError(error) || (error.response && error.response.status !== 408)) throw error
    return (await http.post<T>(url, payload, config)).data
  }
}

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

// every request that fails while a refresh is running waits on the same promise
function refreshOnce() {
  if (!refreshHandler) return Promise.reject(new Error('No refresh handler registered'))
  refreshPromise ??= refreshHandler().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

function endSession(reason?: UnauthorizedReason) {
  clearTokens()
  unauthorizedHandler?.(reason)
}

http.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!isAxiosError(error)) throw error

<<<<<<< HEAD
    if (error.response?.status === 403 && error.response.data?.code === 'ACCOUNT_DISABLED') {
=======
    if (
      error.response?.status === 403 &&
      error.response.data?.code === 'ACCOUNT_DISABLED'
    ) {
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
      endSession('account-disabled')
      throw error
    }

    if (error.response?.status !== 401 || !error.config) throw error

    const config: RetriableConfig = error.config
    const url = config.url ?? ''
    if (NO_REFRESH_ENDPOINTS.some((endpoint) => url.endsWith(endpoint))) throw error

    if (config._retried) {
      endSession()
      throw error
    }
    config._retried = true

    try {
      await refreshOnce()
    } catch {
      endSession()
      throw error
    }
    return http(config)
  },
)
