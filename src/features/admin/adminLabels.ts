import {
  LOAD_STATUSES,
  REQUEST_STATUSES,
  TRIP_STATUSES,
  type LoadStatus,
  type RequestStatus,
  type TripStatus,
} from '@/types'

// Arabic labels mirror StatusBadge; kept here for filter selects and tables.

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  scheduled: 'مجدولة',
  in_progress: 'جارية',
  completed: 'مكتملة',
  cancelled: 'ملغاة',
}

export const LOAD_STATUS_LABELS: Record<LoadStatus, string> = {
  open: 'متاحة',
  matched: 'تمت المطابقة',
  delivered: 'تم التسليم',
  cancelled: 'ملغاة',
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'قيد الانتظار',
  accepted: 'مقبول',
  rejected: 'مرفوض',
  delivered: 'تم التسليم',
  cancelled: 'ملغاة',
}

function options<T extends string>(labels: Record<T, string>, values: readonly T[]) {
  return [
    { value: '', label: 'الكل' },
    ...values.map((value) => ({ value, label: labels[value] })),
  ]
}

export const TRIP_STATUS_OPTIONS = options(TRIP_STATUS_LABELS, TRIP_STATUSES)
export const LOAD_STATUS_OPTIONS = options(LOAD_STATUS_LABELS, LOAD_STATUSES)
export const REQUEST_STATUS_OPTIONS = options(REQUEST_STATUS_LABELS, REQUEST_STATUSES)

// contract 5.11: exact audit action names
export const AUDIT_ACTIONS = [
  'user.disable',
  'user.enable',
  'trip.status',
  'load.cancel',
  'request.cancel',
  'request.reset-delivery-attempts',
  'rating.delete',
] as const

export const AUDIT_ACTION_OPTIONS = [
  { value: '', label: 'كل الإجراءات' },
  ...AUDIT_ACTIONS.map((action) => ({ value: action, label: action })),
]
