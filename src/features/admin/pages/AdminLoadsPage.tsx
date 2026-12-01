import { Link } from 'react-router'
import { Card } from '@/components/Card'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDateTime, formatKg } from '@/lib/format'
import { listLoads } from '@/services/admin/adminService'
import { LOAD_STATUSES } from '@/types'
import type { Load } from '@/types'
import { LOAD_STATUS_OPTIONS } from '../adminLabels'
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

export function AdminLoadsPage() {
  const { getParam, setParams } = useUrlState()

  const query = {
    status: parseEnum(getParam('status'), LOAD_STATUSES),
    ownerId: getParam('ownerId') || undefined,
    q: getParam('q') || undefined,
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listLoads(query), [queryKey])

  const columns: DataTableColumn<Load>[] = [
    {
      id: 'product',
      header: 'الحمولة',
      render: (load) => (
        <Link
          to={`/admin/loads/${load.id}`}
          className="font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          {load.productType}
        </Link>
      ),
    },
    { id: 'weight', header: 'الوزن', render: (load) => formatKg(load.weightKg) },
    {
      id: 'route',
      header: 'المسار',
      render: (load) => `${load.pickupCityName} ← ${load.dropoffCityName}`,
    },
    {
      id: 'owner',
      header: 'المالك',
      render: (load) => (
        <div className="space-y-1">
          <p className="font-semibold">{load.owner.name}</p>
          <p dir="ltr" className="text-xs text-muted">
            {load.owner.phone ?? '—'}
          </p>
        </div>
      ),
    },
    { id: 'status', header: 'الحالة', render: (load) => <StatusBadge status={load.status} /> },
    {
      id: 'ready',
      header: 'جاهزة منذ',
      render: (load) => formatDateTime(load.readyTime),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">الحمولات</h1>
        <p className="mt-2 text-sm text-muted">مراجعة حمولات الشاحنين وحالاتها.</p>
      </div>

      <Card className="space-y-4 p-4">
        <FilterBar>
          <SearchInput
            value={query.q ?? ''}
            onChange={(value) => setParams({ q: value || null, page: 1 })}
            placeholder="المنتج أو الملاحظات…"
            label="بحث في الحمولات"
            className="min-w-56 flex-1"
          />
          <AdminSelect
            label="الحالة"
            value={query.status ?? ''}
            onChange={(value) => setParams({ status: value || null, page: 1 })}
            options={LOAD_STATUS_OPTIONS}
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
            <TruckLoader size={120} label="جارٍ تحميل الحمولات" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(load) => load.id}
            caption="قائمة الحمولات"
            loading={loading}
            emptyTitle="لا توجد حمولات"
            emptyMessage="جرّب تعديل عوامل التصفية أو البحث."
            renderCard={(load) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/admin/loads/${load.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {load.productType}
                  </Link>
                  <StatusBadge status={load.status} />
                </div>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">الوزن</dt>
                    <dd>{formatKg(load.weightKg)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">المسار</dt>
                    <dd>
                      {load.pickupCityName} ← {load.dropoffCityName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">المالك</dt>
                    <dd>{load.owner.name}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">جاهزة منذ</dt>
                    <dd>{formatDateTime(load.readyTime)}</dd>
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
