import { Alert } from '@/components/Alert'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatKg, formatNumber, formatSyp } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import { getCorridorStats } from '@/services/statsService'

function Tile({
  label,
  value,
  hint,
  large = false,
}: {
  label: string
  value: string
  hint?: string
  large?: boolean
}) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p
        className={
          large ? 'mt-2 text-4xl font-bold text-primary sm:text-5xl' : 'mt-2 text-3xl font-bold'
        }
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Card>
  )
}

export function StatsPage() {
  const stats = useAsyncData(() => getCorridorStats(), [])

  if (stats.loading)
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الإحصائيات" />
      </Card>
    )
  if (stats.error) return <ErrorState message={stats.error} onRetry={() => void stats.reload()} />
  const data = stats.data
  if (!data) return <Alert>لا توجد بيانات</Alert>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">إحصائيات الممر</h1>
        <p className="mt-2 text-sm text-muted">
          أثر مشاركة الشاحنات على تكلفة الكيلو والسعة على ممر اللاذقية ↔ دمشق.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Tile
          large
          label="توفير في تكلفة الكيلو"
          value={data.savingsPercent === null ? '—' : `${formatNumber(data.savingsPercent)}%`}
          hint="مقارنة بين الشاحنة المنفردة والمنصة"
        />
        <Tile
          label="متوسط كلفة المنصة"
<<<<<<< HEAD
          value={data.platformAvgCostPerKg === null ? '—' : formatSyp(data.platformAvgCostPerKg)}
=======
          value={
            data.platformAvgCostPerKg === null ? '—' : formatSyp(data.platformAvgCostPerKg)
          }
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
          hint={`مقابل ${formatSyp(data.baselineCostPerKg)} منفردًا`}
        />
        <Tile
          label="متوسط الإشغال"
          value={
            data.avgOccupancyPercent === null ? '—' : `${formatNumber(data.avgOccupancyPercent)}%`
          }
          hint="نسبة السعة المستخدمة على المقاطع"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Tile label="كغ تم تسليمها" value={formatKg(data.deliveredKg)} />
        <Tile label="طلبات مسلّمة" value={formatNumber(data.deliveredRequests)} />
        <Tile label="رحلات عودة محمّلة" value={formatNumber(data.returnTripsWithLoad)} />
      </div>
    </div>
  )
}
