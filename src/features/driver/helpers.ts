import { useCallback, useEffect, useRef, useState } from 'react'
import { driverErrorMessage } from './errorMessages'
import type { RequestStatus, TripStatus, TruckType } from '@/types/domain'

// TODO: swap for shared helpers once a common lib exists
export function formatNumber(value: number) {
  return new Intl.NumberFormat('ar-SY', { maximumFractionDigits: 0 }).format(value)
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
