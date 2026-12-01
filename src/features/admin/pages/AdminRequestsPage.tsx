import { Link } from 'react-router'
import { Card } from '@/components/Card'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import { listRequests } from '@/services/admin/adminService'
import { REQUEST_STATUSES } from '@/types'
import type { Request } from '@/types'
import { REQUEST_STATUS_OPTIONS } from '../adminLabels'
import { AdminErrorState } from '../components/AdminErrorState'
import { AdminSelect } from '../components/AdminSelect'
import { DataTable, type DataTableColumn } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { Pagination } from '../components/Pagination'
import { ResultsSummary } from '../components/ResultsSummary'
import { useAdminData } from '../components/useAdminData'
import { useUrlState } from '../components/useUrlState'
import { parseEnum, parseLimit, parsePage } from '../adminQuery'

const LOCKED_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: 'true', label: 'المقفلة فقط' },
]

export function AdminRequestsPage() {
  const { getParam, setParams } = useUrlState()

  const query = {
    status: parseEnum(getParam('status'), REQUEST_STATUSES),
    tripId: getParam('tripId') || undefined,
    loadId: getParam('loadId') || undefined,
    locked: getParam('locked') === 'true' ? true : undefined,
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listRequests(query), [queryKey])

  const columns: DataTableColumn<Request>[] = [
    {
      id: 'product',
      header: 'الطلب',
      render: (request) => (
        <Link
          to={`/admin/requests/${request.id}`}
          className="font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          {request.productType}
        </Link>
      ),
    },
    { id: 'weight', header: 'الوزن', render: (request) => formatKg(request.weightKg) },
    {
      id: 'route',
      header: 'المسار',
      render: (request) => `${request.pickupStop.cityName} ← ${request.dropoffStop.cityName}`,
    },
    {
      id: 'shipper',
      header: 'الشاحن',
      render: (request) => <span className="font-semibold">{request.shipper.name}</span>,
    },
    {
      id: 'driver',
      header: 'السائق',
      render: (request) => <span className="font-semibold">{request.driver.name}</span>,
    },
    {
      id: 'status',
      header: 'الحالة',
      render: (request) => <StatusBadge status={request.status} />,
    },
    {
      id: 'price',
      header: 'السعر',
      render: (request) => formatSyp(request.totalPrice),
    },
    {
      id: 'created',
      header: 'أُنشئ',
      render: (request) => formatDateTime(request.createdAt),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">الطلبات</h1>
        <p className="mt-2 text-sm text-muted">مراجعة طلبات الشاحنين والسائقين.</p>
      </div>

      <Card className="space-y-4 p-4">
        <FilterBar>
          <AdminSelect
            label="الحالة"
            value={query.status ?? ''}
            onChange={(value) => setParams({ status: value || null, page: 1 })}
            options={REQUEST_STATUS_OPTIONS}
            className="w-44"
          />
          <AdminSelect
            label="التسليم المقفل"
            value={query.locked === true ? 'true' : ''}
            onChange={(value) => setParams({ locked: value || null, page: 1 })}
            options={LOCKED_OPTIONS}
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
            <TruckLoader size={120} label="جارٍ تحميل الطلبات" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(request) => request.id}
            caption="قائمة الطلبات"
            loading={loading}
            emptyTitle="لا توجد طلبات"
            emptyMessage="جرّب تعديل عوامل التصفية."
            renderCard={(request) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/admin/requests/${request.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {request.productType}
                  </Link>
                  <StatusBadge status={request.status} />
                </div>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">المسار</dt>
                    <dd>
                      {request.pickupStop.cityName} ← {request.dropoffStop.cityName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">الشاحن / السائق</dt>
                    <dd>
                      {request.shipper.name} · {request.driver.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">الوزن / السعر</dt>
                    <dd>
                      {formatKg(request.weightKg)} · {formatSyp(request.totalPrice)}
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
