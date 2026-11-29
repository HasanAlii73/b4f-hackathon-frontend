import { getErrorMessage } from '@/lib/errors'
import { isDriverApiError } from '@/services/driver/errors'

const CODE_MESSAGES: Record<string, string> = {
  TRUCK_NOT_YOURS: 'هذه الشاحنة لا تخصك',
  TRUCK_NOT_FOUND: 'الشاحنة غير موجودة',
  INVALID_RETURN_TRIP: 'رحلة العودة غير صالحة',
  INVALID_STATUS_TRANSITION: 'لا يمكن تغيير الحالة في هذه المرحلة',
  TRIP_HAS_ACCEPTED_REQUESTS: 'لا يمكن إلغاء رحلة عليها طلبات مقبولة',
  CAPACITY_EXCEEDED: 'السعة لم تعد كافية',
  INVALID_DELIVERY_CODE: 'رمز التسليم غير صحيح',
  TOO_MANY_ATTEMPTS: 'محاولات كثيرة، حاول مرة أخرى بعد 15 دقيقة',
  FORBIDDEN: 'ليس لديك صلاحية على هذا المورد',
}

export function driverErrorMessage(error: unknown): string {
  if (isDriverApiError(error)) {
    if (error.code && CODE_MESSAGES[error.code]) return CODE_MESSAGES[error.code]
    if (error.messages.length > 1) return error.messages.join('، ')
    if (error.messages.length === 1) return error.messages[0]
    return error.message
  }
  return getErrorMessage(error)
}
