import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '@/lib/errors'
import { isDriverApiError } from '@/services/driver/errors'
import type { RequestStatus, TripStatus, TruckType } from '@/services/driver/types'

// TODO: swap these local helpers for shared ones once Hasan merges
export function formatNumber(value: number) {
  return new Intl.NumberFormat('ar-SY', { maximumFractionDigits: 0 }).format(value)
}
export function formatMoney(value: number) {
  return `${formatNumber(value)} ل.س`
}
export function formatWeight(value: number) {
  return `${formatNumber(value)} كغ`
}
export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('ar-SY', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  )
}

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

type AsyncDataState<T> = { data: T | null; error: string | null; loading: boolean }
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncDataState<T>>({ data: null, error: null, loading: true })
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
    let cancelled = false
    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false })
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ data: null, error: driverErrorMessage(error), loading: false })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  const reload = useCallback(async () => {
    try {
      const data = await fetcherRef.current()
      setState({ data, error: null, loading: false })
      return data
    } catch (error) {
      setState({ data: null, error: driverErrorMessage(error), loading: false })
      throw error
    }
  }, [])
  return { ...state, reload }
}
