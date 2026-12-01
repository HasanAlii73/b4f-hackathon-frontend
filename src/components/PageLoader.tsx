import { lazy, Suspense } from 'react'
import TruckLoader from '@/components/truck-loader/TruckLoader'

const KaskalLogo = lazy(() => import('@/components/Kaskallogo'))

export function PageLoader() {
  return (
    <Suspense
      fallback={
        <div
          className="animate-fade-in flex min-h-svh items-center justify-center text-primary"
        >
          <TruckLoader size={120} label="جارٍ التحميل" />
        </div>
      }
    >
      <div
        role="status"
        aria-label="جارٍ التحميل"
        className="animate-fade-in flex min-h-svh items-center justify-center text-primary"
      >
        <KaskalLogo loop className="w-full max-w-md bg-transparent text-primary" />
      </div>
    </Suspense>
  )
}
