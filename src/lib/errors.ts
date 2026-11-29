import { isAxiosError } from 'axios'
import {
  ERROR_MESSAGES,
  GENERIC_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
  STATUS_MESSAGES,
} from '@/lib/errorMessages'
import type { ApiError, ErrorCode } from '@/types/domain'

export class AppError extends Error {
  name = 'AppError'
  code?: ErrorCode
  status?: number

  constructor(message: string, code?: ErrorCode, status?: number) {
    super(message)
    this.code = code
    this.status = status
  }
}

export type ParsedApiError = {
  code: ErrorCode | null
  status: number | null
  messages: string[]
}

function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && Object.hasOwn(ERROR_MESSAGES, value)
}

function toMessages(message: unknown): string[] {
  if (typeof message === 'string') return [message]
  if (Array.isArray(message)) {
    return message.filter((item): item is string => typeof item === 'string')
  }
  return []
}

export function parseApiError(error: unknown): ParsedApiError {
  if (error instanceof AppError) {
    return { code: error.code ?? null, status: error.status ?? null, messages: [error.message] }
  }
  if (isAxiosError<Partial<ApiError>>(error)) {
    const data = error.response?.data
    return {
      code: isErrorCode(data?.code) ? data.code : null,
      status: error.response?.status ?? null,
      messages: toMessages(data?.message),
    }
  }
  if (error instanceof Error) return { code: null, status: null, messages: [error.message] }
  return { code: null, status: null, messages: [] }
}

export function getErrorMessage(error: unknown): string {
  const { code, status, messages } = parseApiError(error)

  if (code) return ERROR_MESSAGES[code]
  if (isAxiosError(error) && !error.response) return NETWORK_ERROR_MESSAGE
  if (status === 400 && messages.length > 0) return messages.join('، ')
  if (status !== null) {
    const statusMessage = STATUS_MESSAGES[status] ?? (status >= 500 ? STATUS_MESSAGES[500] : null)
    if (statusMessage) return statusMessage
  }
  // AppError messages are written in Arabic by the app, never raw server text
  if (error instanceof AppError) return error.message
  return GENERIC_ERROR_MESSAGE
}
