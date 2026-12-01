import { useSyncExternalStore } from 'react'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getLoadingStatus, subscribeToLoadingStatus } from '@/lib/loadingStatus'

export function FilterLoadingStatus() {
  const loading = useSyncExternalStore(subscribeToLoadingStatus, getLoadingStatus, () => false)

  if (!loading) return null

  return <TruckLoader size={40} label="جارٍ تحديث النتائج" className="shrink-0 text-primary" />
}
