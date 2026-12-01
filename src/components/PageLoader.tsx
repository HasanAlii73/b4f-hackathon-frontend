import TruckLoader from '@/components/truck-loader/TruckLoader'

export function PageLoader() {
  return (
    <div className="animate-fade-in flex min-h-svh items-center justify-center text-primary">
      <TruckLoader size={120} label="جارٍ التحميل" />
    </div>
  )
}
