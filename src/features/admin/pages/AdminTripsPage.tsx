import { Link } from 'react-router'
import { Card } from '@/components/Card'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import { listTrips } from '@/services/admin/adminService'
import { TRIP_STATUS_OPTIONS } from '../adminLabels'
import { TRIP_STATUSES, type Trip as TripEntity } from '@/types'
import { AdminErrorState } from '../components/AdminErrorState'
import { AdminSelect } from '../components/AdminSelect'
import { DataTable, type DataTableColumn } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { Pagination } from '../components/Pagination'
import { ResultsSummary } from '../components/ResultsSummary'
import { SearchInput } from '../components/SearchInput'
import { useAdminData } from '../components/useAdminData'
import { useUrlState } from '../components/useUrlState'
import { parseEnum, parseLimit, parsePage } from '../adminQuery'

function routeLabel(trip: TripEntity) {
  const first = trip.stops[0]
  const last = trip.stops[trip.stops.length - 1]
  return `${first?.cityName ?? '—'} ← ${last?.cityName ?? '—'}`
}

export function AdminTripsPage() {
  const { getParam, setParams } = useUrlState()

  const query = {
    status: parseEnum(getParam('status'), TRIP_STATUSES),
    driverId: getParam('driverId') || undefined,
    q: getParam('q') || undefined,
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listTrips(query), [queryKey])

  const columns: DataTableColumn<TripEntity>[] = [
    {
      id: 'route',
      header: 'المسار',
      render: (trip) => (
        <Link
          to={`/admin/trips/${trip.id}`}
          className="font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          {routeLabel(trip)}
        </Link>
      ),
    },
    {
      id: 'driver',
      header: 'السائق',
      render: (trip) => (
        <div className="space-y-1">
          <p className="font-semibold">{trip.driver.name}</p>
          <p dir="ltr" className="text-xs text-muted">
            {trip.driver.phone ?? '—'}
          </p>
        </div>
      ),
    },
    { id: 'status', header: 'الحالة', render: (trip) => <StatusBadge status={trip.status} /> },
    {
      id: 'departure',
      header: 'المغادرة',
      render: (trip) => formatDateTime(trip.departureTime),
    },
    {
      id: 'capacity',
      header: 'السعة',
      render: (trip) => formatKg(trip.capacityKg),
    },
    {
      id: 'price',
      header: 'سعر الكيلو',
      render: (trip) => formatSyp(trip.pricePerKg),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">الرحلات</h1>
        <p className="mt-2 text-sm text-muted">مراجعة رحلات المنصة وحالاتها.</p>
      </div>

      <Card className="space-y-4 p-4">
        <FilterBar>
          <SearchInput
            value={query.q ?? ''}
            onChange={(value) => setParams({ q: value || null, page: 1 })}
            placeholder="اسم المدينة…"
            label="بحث في الرحلات"
            className="min-w-56 flex-1"
          />
          <AdminSelect
            label="الحالة"
            value={query.status ?? ''}
            onChange={(value) => setParams({ status: value || null, page: 1 })}
            options={TRIP_STATUS_OPTIONS}
            className="w-40"
          />
          <FilterLoadingStatus />
        </FilterBar>

        <ResultsSummary
          total={data?.total ?? 0}
          page={query.page}
          limit={query.limit}
          loading={loading}
        />

        {error ? (
          <AdminErrorState error={error} onRetry={() => void reload()} />
        ) : loading && !data ? (
          <div className="flex justify-center py-10">
            <TruckLoader size={120} label="جارٍ تحميل الرحلات" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(trip) => trip.id}
            caption="قائمة الرحلات"
            loading={loading}
            emptyTitle="لا توجد رحلات"
            emptyMessage="جرّب تعديل عوامل التصفية أو البحث."
            renderCard={(trip) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/admin/trips/${trip.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {routeLabel(trip)}
                  </Link>
                  <StatusBadge status={trip.status} />
                </div>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">السائق</dt>
                    <dd>{trip.driver.name}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">الهاتف</dt>
                    <dd dir="ltr">{trip.driver.phone ?? '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">المغادرة</dt>
                    <dd>{formatDateTime(trip.departureTime)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">السعة / سعر الكيلو</dt>
                    <dd>
                      {formatKg(trip.capacityKg)} · {formatSyp(trip.pricePerKg)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          />
        )}

        {data && (
          <Pagination
            page={query.page}
            limit={query.limit}
            total={data.total}
            loading={loading}
            onPageChange={(page) => setParams({ page })}
            onLimitChange={(limit) => setParams({ limit, page: 1 })}
          />
        )}
      </Card>
    </div>
  )
}
