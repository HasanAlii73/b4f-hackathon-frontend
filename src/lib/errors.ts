import { isAxiosError } from 'axios'
import type { ApiErrorResponse } from '@/types/api'

export class AppError extends Error {
  name = 'AppError'
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message

  if (isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) return 'تعذر الاتصال بالخادم، تحقق من اتصالك'
    const message = error.response.data?.message
    if (typeof message === 'string') return message
    if (Array.isArray(message)) return message.join('، ')
  }

  return 'حدث خطأ غير متوقع'
}
