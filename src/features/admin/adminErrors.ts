import { isAxiosError } from 'axios'
import { AppError, getErrorMessage, parseApiError } from '@/lib/errors'

// One admin code -> Arabic message map (contract 5.11 + shared error rules).
export const ADMIN_ERROR_MESSAGES: Record<string, string> = {
  USER_NOT_FOUND: 'المستخدم غير موجود',
  CANNOT_DISABLE_SELF: 'لا يمكنك تعطيل حسابك الحالي',
  LAST_ADMIN: 'لا يمكن تعطيل آخر حساب مدير نشط',
  TRIP_NOT_FOUND: 'الرحلة غير موجودة',
  INVALID_STATUS_TRANSITION: 'لا يمكن تنفيذ هذا الإجراء في الحالة الحالية',
  TRIP_HAS_UNDELIVERED_REQUESTS: 'توجد طلبات مقبولة غير مسلّمة على هذه الرحلة',
  LOAD_NOT_FOUND: 'الحمولة غير موجودة',
  LOAD_HAS_ACTIVE_REQUEST: 'لهذه الحمولة طلب نشط',
  REQUEST_NOT_FOUND: 'الطلب غير موجود',
  RATING_NOT_FOUND: 'التقييم غير موجود',
  REQUEST_TIMEOUT: 'انتهت مهلة الطلب من الخادم، أعد المحاولة',
  ACCOUNT_DISABLED: 'تم تعطيل هذا الحساب',
  FORBIDDEN: 'ليس لديك صلاحية لتنفيذ هذا الإجراء',
}

export function getAdminErrorCode(error: unknown): string | null {
  return rawCode(error)
}

function rawCode(error: unknown): string | null {
  if (error instanceof AppError && typeof error.code === 'string') return error.code
  if (isAxiosError(error)) {
    const code = error.response?.data?.code
    return typeof code === 'string' ? code : null
  }
  return null
}

export function getAdminErrorMessages(error: unknown): string[] {
  const code = rawCode(error)
  if (code && ADMIN_ERROR_MESSAGES[code]) return [ADMIN_ERROR_MESSAGES[code]]

  const parsed = parseApiError(error)
  if (parsed.messages.length > 0) return parsed.messages
  return [getErrorMessage(error)]
}

export function getAdminErrorMessage(error: unknown): string {
  return getAdminErrorMessages(error).join('، ')
}
