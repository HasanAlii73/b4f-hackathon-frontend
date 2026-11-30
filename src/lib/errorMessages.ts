import type { ErrorCode } from '@/types/domain'

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  EMAIL_TAKEN: 'هذا البريد الإلكتروني مسجل مسبقًا',
  TRUCK_NOT_YOURS: 'هذه الشاحنة لا تخصك',
  TRUCK_NOT_FOUND: 'الشاحنة غير موجودة',
  INVALID_RETURN_TRIP:
    'لا يمكن ربطها كرحلة عودة: يجب أن تبدأ من مدينة وصول رحلتك الأصلية وبعد انتهائها',
  INVALID_STATUS_TRANSITION: 'لا يمكن تنفيذ هذا الإجراء في الحالة الحالية',
  TRIP_HAS_ACCEPTED_REQUESTS: 'لا يمكن إلغاء رحلة فيها طلبات مقبولة',
  TRIP_HAS_UNDELIVERED_REQUESTS: 'يجب تسليم الطلبات المقبولة أو إلغاؤها أولًا',
  FORBIDDEN: 'ليس لديك صلاحية لتنفيذ هذا الإجراء',
  LOAD_NOT_OPEN: 'هذه الحمولة لم تعد متاحة',
  LOAD_NOT_YOURS: 'هذه الحمولة لا تخصك',
  LOAD_NOT_FOUND: 'الحمولة غير موجودة',
  TRIP_NOT_FOUND: 'الرحلة غير موجودة',
  LOAD_HAS_ACTIVE_REQUEST: 'لهذه الحمولة طلب نشط بالفعل',
  TRIP_NOT_MATCHING: 'هذه الرحلة لم تعد مناسبة لهذه الحمولة',
  CAPACITY_EXCEEDED: 'لا تتسع الشاحنة لهذه الحمولة على هذا المقطع',
  INVALID_DELIVERY_CODE: 'رمز التسليم غير صحيح',
  NOT_DELIVERED: 'لا يمكن التقييم قبل تسليم الطلب',
  ALREADY_RATED: 'لقد قيّمت هذا الطلب مسبقًا',
  ACCOUNT_DISABLED: 'Your account is disabled, contact support',
  USER_NOT_FOUND: 'المستخدم غير موجود',
  CANNOT_DISABLE_SELF: 'لا يمكنك تعطيل حسابك الخاص',
  LAST_ADMIN: 'لا يمكن تعطيل آخر حساب إداري',
  REQUEST_NOT_FOUND: 'الطلب غير موجود',
  RATING_NOT_FOUND: 'التقييم غير موجود',
  REQUEST_TIMEOUT: 'انتهت مهلة الطلب',
}

export const STATUS_MESSAGES: Partial<Record<number, string>> = {
  401: 'انتهت الجلسة، يرجى تسجيل الدخول مجددًا',
  403: 'ليس لديك صلاحية لتنفيذ هذا الإجراء',
  404: 'العنصر المطلوب غير موجود',
  408: 'انتهت مهلة الطلب. أعد المحاولة للقراءة، وتحقق من حالة العملية قبل تكرارها.',
  429: 'محاولات كثيرة، يرجى الانتظار قليلًا قبل المحاولة مجددًا',
  500: 'حدث خطأ في الخادم، حاول مجددًا لاحقًا',
}

export const NETWORK_ERROR_MESSAGE = 'تعذر الاتصال بالخادم، تحقق من اتصالك'

export const GENERIC_ERROR_MESSAGE = 'حدث خطأ غير متوقع'
