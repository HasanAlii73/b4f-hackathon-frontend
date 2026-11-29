import type { RequestStatus, TripStatus, TruckType } from '@/services/driver/types'

export const TRUCK_TYPE_LABELS: Record<TruckType, string> = {
  open: 'مكشوفة',
  covered: 'مغطاة',
  refrigerated: 'مبردة',
}

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  scheduled: 'مجدولة',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتملة',
  cancelled: 'ملغاة',
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'بانتظار ردك',
  accepted: 'مقبول',
  rejected: 'مرفوض',
  delivered: 'تم التسليم',
  cancelled: 'ملغى',
}
