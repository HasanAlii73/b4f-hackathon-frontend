import { Alert } from '@/components/Alert'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatNumber, formatSyp } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as adminService from '@/services/admin/adminService'
import type { AdminOverview } from '@/types/domain'
import { Link } from 'react-router'
import { StatCard } from './components/StatCard'

type CountItem = {
  label: string
  value: number
<<<<<<< HEAD
  status?:
    | 'scheduled'
    | 'in_progress'
    | 'completed'
    | 'cancelled'
    | 'open'
    | 'matched'
    | 'delivered'
    | 'pending'
    | 'accepted'
    | 'rejected'
=======
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'open' | 'matched' | 'delivered' | 'pending' | 'accepted' | 'rejected'
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
}

function CountGroupCard({ title, items }: { title: string; items: CountItem[] }) {
  return (
    <Card className="p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-lg bg-surface-dark p-3">
            <dt className="text-xs text-muted">
<<<<<<< HEAD
              {item.status ? <StatusBadge status={item.status} /> : item.label}
=======
              {item.status ? (
                <StatusBadge status={item.status} />
              ) : (
                item.label
              )}
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
            </dt>
            <dd className="mt-2 text-xl font-bold">{formatNumber(item.value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function attentionItems(overview: AdminOverview) {
  return [
    {
      id: 'acceptedOnDepartedTrips',
      label: 'طلبات مقبولة على رحلات غادرت',
      count: overview.stuck.acceptedOnDepartedTrips,
      to: '/admin/requests?status=accepted',
    },
    {
      id: 'tripsInProgressOver24h',
      label: 'رحلات قيد التنفيذ منذ أكثر من 24 ساعة',
      count: overview.stuck.tripsInProgressOver24h,
      to: '/admin/trips?status=in_progress',
    },
    {
      id: 'lockedDeliveries',
      label: 'عمليات تسليم مقفلة',
      count: overview.stuck.lockedDeliveries,
      to: '/admin/requests?locked=true',
    },
    {
      id: 'openLoadsOlderThan7Days',
      label: 'حمولات مفتوحة أقدم من 7 أيام',
      count: overview.stuck.openLoadsOlderThan7Days,
      to: '/admin/loads?status=open',
    },
  ].filter((item) => item.count > 0)
}

export function AdminDashboardPage() {
  const dashboard = useAsyncData(
    () => Promise.all([adminService.getOverview(), adminService.getCorridorStats()]),
    [],
  )

  if (dashboard.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل لوحة الإدارة" />
      </Card>
    )
  }
  if (dashboard.error) {
<<<<<<< HEAD
    return <ErrorState message={dashboard.error} onRetry={() => void dashboard.reload()} />
=======
    return (
      <ErrorState message={dashboard.error} onRetry={() => void dashboard.reload()} />
    )
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
  }
  if (!dashboard.data) return <Alert>تعذر تحميل بيانات لوحة الإدارة</Alert>

  const [overview, stats] = dashboard.data
  const attention = attentionItems(overview)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">نظرة عامة</h1>
        <p className="mt-2 text-sm text-muted">ملخص المنصة ومؤشرات الممر.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CountGroupCard
          title="المستخدمون"
          items={[
            { label: 'الشاحنون', value: overview.users.shipper },
            { label: 'السائقون', value: overview.users.driver },
            { label: 'المديرون', value: overview.users.admin },
            { label: 'حسابات معطلة', value: overview.users.disabled },
          ]}
        />
        <CountGroupCard
          title="الرحلات"
          items={[
            { label: 'مجدولة', status: 'scheduled', value: overview.trips.scheduled },
            { label: 'قيد التنفيذ', status: 'in_progress', value: overview.trips.in_progress },
            { label: 'مكتملة', status: 'completed', value: overview.trips.completed },
            { label: 'ملغاة', status: 'cancelled', value: overview.trips.cancelled },
          ]}
        />
        <CountGroupCard
          title="الحمولات"
          items={[
            { label: 'مفتوحة', status: 'open', value: overview.loads.open },
            { label: 'تمت المطابقة', status: 'matched', value: overview.loads.matched },
            { label: 'تم التسليم', status: 'delivered', value: overview.loads.delivered },
            { label: 'ملغاة', status: 'cancelled', value: overview.loads.cancelled },
          ]}
        />
        <CountGroupCard
          title="الطلبات"
          items={[
            { label: 'قيد الانتظار', status: 'pending', value: overview.requests.pending },
            { label: 'مقبولة', status: 'accepted', value: overview.requests.accepted },
            { label: 'مرفوضة', status: 'rejected', value: overview.requests.rejected },
            { label: 'تم التسليم', status: 'delivered', value: overview.requests.delivered },
            { label: 'ملغاة', status: 'cancelled', value: overview.requests.cancelled },
          ]}
        />
      </div>

      <section aria-labelledby="corridor-stats-heading" className="space-y-3">
        <h2 id="corridor-stats-heading" className="text-xl font-bold">
          إحصائيات الممر
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="تكلفة الكيلو الأساسية" value={formatSyp(stats.baselineCostPerKg)} />
          <StatCard
            label="متوسط تكلفة الكيلو على المنصة"
<<<<<<< HEAD
            value={
              stats.platformAvgCostPerKg === null ? null : formatSyp(stats.platformAvgCostPerKg)
            }
=======
            value={stats.platformAvgCostPerKg === null ? null : formatSyp(stats.platformAvgCostPerKg)}
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
          />
          <StatCard
            label="التوفير في تكلفة الكيلو"
            value={stats.savingsPercent === null ? null : `${formatNumber(stats.savingsPercent)}%`}
          />
          <StatCard
            label="متوسط الإشغال"
            value={
              stats.avgOccupancyPercent === null
                ? null
                : `${formatNumber(stats.avgOccupancyPercent)}%`
            }
          />
          <StatCard label="طلبات مسلّمة" value={formatNumber(stats.deliveredRequests)} />
          <StatCard label="رحلات عودة محمّلة" value={formatNumber(stats.returnTripsWithLoad)} />
        </div>
      </section>

      <section aria-labelledby="attention-heading" className="space-y-3">
        <div>
          <h2 id="attention-heading" className="text-xl font-bold">
            يحتاج إلى متابعة
          </h2>
          <p className="mt-1 text-sm text-muted">حالات تحتاج إلى مراجعة من الإدارة.</p>
        </div>
        <Card className="p-4 sm:p-5">
          {attention.length === 0 ? (
            <EmptyState title="لا توجد حالات تحتاج إلى متابعة" />
          ) : (
            <ul className="divide-y divide-border-muted">
              {attention.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    className="flex min-h-14 items-center justify-between gap-4 rounded-lg px-3 py-2 transition-colors hover:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="font-semibold">{item.label}</span>
                    <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-danger/10 px-2.5 py-1 text-sm font-bold text-danger">
                      {formatNumber(item.count)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  )
}
