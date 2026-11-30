import { Alert } from '@/components/Alert'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatKg, formatNumber, formatSyp } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import { useRevealOnScroll } from '@/lib/useRevealOnScroll'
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
    <Card
      className={
        large
          ? 'card-hover relative overflow-hidden border-primary/30 bg-gradient-to-b from-primary/10 to-surface p-5'
          : 'card-hover p-5'
      }
    >
      {large && (
        <span
          aria-hidden="true"
          className="absolute -end-8 -top-8 size-28 rounded-full bg-primary/10 blur-2xl"
        />
      )}
      <p className="relative text-sm font-semibold text-muted">{label}</p>
      <p
        className={
          large
            ? 'relative mt-2 text-4xl font-bold tabular-nums text-primary sm:text-5xl'
            : 'relative mt-2 text-3xl font-bold tabular-nums'
        }
      >
        {value}
      </p>
      {hint && <p className="relative mt-2 text-xs text-muted">{hint}</p>}
    </Card>
  )
}

export function StatsPage() {
  const stats = useAsyncData(() => getCorridorStats(), [])
  const primaryStatsReveal = useRevealOnScroll<HTMLDivElement>()
  const secondaryStatsReveal = useRevealOnScroll<HTMLDivElement>()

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
      <PageHeader
        eyebrow="مؤشرات المنصة"
        title="إحصائيات الممر"
        description="أثر مشاركة الشاحنات على تكلفة الكيلو والسعة على ممر اللاذقية ↔ دمشق."
      />

      <div
        ref={primaryStatsReveal}
        data-reveal-stagger
        className="grid gap-4 lg:grid-cols-3"
      >
        <Tile
          large
          label="توفير في تكلفة الكيلو"
          value={data.savingsPercent === null ? '—' : `${formatNumber(data.savingsPercent)}%`}
          hint="مقارنة بين الشاحنة المنفردة والمنصة"
        />
        <Tile
          label="متوسط كلفة المنصة"
          value={data.platformAvgCostPerKg === null ? '—' : formatSyp(data.platformAvgCostPerKg)}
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

      <div
        ref={secondaryStatsReveal}
        data-reveal-stagger
        className="grid gap-4 sm:grid-cols-3"
      >
        <Tile label="كغ تم تسليمها" value={formatKg(data.deliveredKg)} />
        <Tile label="طلبات مسلّمة" value={formatNumber(data.deliveredRequests)} />
        <Tile label="رحلات عودة محمّلة" value={formatNumber(data.returnTripsWithLoad)} />
      </div>
    </div>
  )
}
