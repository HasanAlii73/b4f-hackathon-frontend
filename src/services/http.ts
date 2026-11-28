import axios, { isAxiosError } from 'axios'
import { getToken } from '@/lib/tokenStorage'

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register']

let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(fn: (() => void) | null) {
  unauthorizedHandler = fn
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? ''
      if (!AUTH_ENDPOINTS.some((endpoint) => url.endsWith(endpoint))) unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)
