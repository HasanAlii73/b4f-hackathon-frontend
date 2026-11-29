import { isAxiosError } from 'axios'
import type { ApiError, ErrorCode } from '@/types'

export class DriverApiError extends Error {
  readonly code?: ErrorCode | string
  readonly status?: number
  readonly messages: string[]

  constructor(message: string, options: { code?: ErrorCode | string; status?: number; messages?: string[] } = {}) {
    super(message)
    this.name = 'DriverApiError'
    this.code = options.code
    this.status = options.status
    this.messages = options.messages ?? []
  }
}

function toMessages(message: unknown): string[] {
  if (typeof message === 'string') return [message]
  if (Array.isArray(message)) return message.filter((item): item is string => typeof item === 'string')
  return []
}

export function toDriverApiError(error: unknown): DriverApiError {
  if (error instanceof DriverApiError) return error
  if (isAxiosError<ApiError>(error)) {
    const body = error.response?.data
    const messages = toMessages(body?.message)
    return new DriverApiError(messages[0] ?? 'حدث خطأ غير متوقع', {
      code: body?.code,
      status: error.response?.status,
      messages,
    })
  }
  if (error instanceof Error) return new DriverApiError(error.message)
  return new DriverApiError('حدث خطأ غير متوقع')
}

export function isDriverApiError(error: unknown): error is DriverApiError {
  return error instanceof DriverApiError
}
