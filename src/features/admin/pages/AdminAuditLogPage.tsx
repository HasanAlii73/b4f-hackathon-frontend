import { Card } from '@/components/Card'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime } from '@/lib/format'
import { listAuditLog } from '@/services/admin/adminService'
import type { AuditLogEntry } from '@/types'
import { AUDIT_ACTION_OPTIONS } from '../adminLabels'
import { AdminErrorState } from '../components/AdminErrorState'
import { AdminSelect } from '../components/AdminSelect'
import { DataTable, type DataTableColumn } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { Pagination } from '../components/Pagination'
import { ResultsSummary } from '../components/ResultsSummary'
import { useAdminData } from '../components/useAdminData'
import { useUrlState } from '../components/useUrlState'
import { parseLimit, parsePage } from '../adminQuery'

const ACTION_LABELS: Record<string, string> = {
  'user.disable': 'تعطيل مستخدم',
  'user.enable': 'تفعيل مستخدم',
  'trip.status': 'تغيير حالة رحلة',
  'load.cancel': 'إلغاء حمولة',
  'request.cancel': 'إلغاء طلب',
  'request.reset-delivery-attempts': 'تصفير محاولات التسليم',
  'rating.delete': 'حذف تقييم',
}

export function AdminAuditLogPage() {
  const { getParam, setParams } = useUrlState()

  const query = {
    action: getParam('action') || undefined,
    adminId: getParam('adminId') || undefined,
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listAuditLog(query), [queryKey])

  const columns: DataTableColumn<AuditLogEntry>[] = [
    {
      id: 'admin',
      header: 'المدير',
      render: (entry) => (
        <div className="space-y-1">
          <p dir="ltr" className="text-sm font-semibold">
            {entry.adminEmail}
          </p>
          <p dir="ltr" className="text-xs text-muted">
            {entry.adminId}
          </p>
        </div>
      ),
    },
    {
      id: 'action',
      header: 'الإجراء',
      render: (entry) => ACTION_LABELS[entry.action] ?? entry.action,
    },
    { id: 'targetType', header: 'النوع', render: (entry) => entry.targetType },
    {
      id: 'targetId',
      header: 'الهدف',
      render: (entry) => (
        <span dir="ltr" className="text-xs text-muted">
          {entry.targetId}
        </span>
      ),
    },
    { id: 'reason', header: 'السبب', render: (entry) => entry.reason },
    {
      id: 'created',
      header: 'التاريخ',
      render: (entry) => formatDateTime(entry.createdAt),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">سجل التدقيق</h1>
        <p className="mt-2 text-sm text-muted">كل إجراءات الإدارة الموثّقة. للقراءة فقط.</p>
      </div>

      <Card className="space-y-4 p-4">
        <FilterBar>
          <AdminSelect
            label="الإجراء"
            value={query.action ?? ''}
            onChange={(value) => setParams({ action: value || null, page: 1 })}
            options={AUDIT_ACTION_OPTIONS}
            className="w-64"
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
            <TruckLoader size={120} label="جارٍ تحميل السجل" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(entry) => entry.id}
            caption="سجل إجراءات الإدارة"
            loading={loading}
            emptyTitle="لا توجد إجراءات"
            emptyMessage="لم تُسجّل أي إجراءات إدارة بعد."
            renderCard={(entry) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{ACTION_LABELS[entry.action] ?? entry.action}</p>
                  <span dir="ltr" className="text-xs text-muted">
                    {entry.adminEmail}
                  </span>
                </div>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">النوع / الهدف</dt>
                    <dd dir="ltr">
                      {entry.targetType} · {entry.targetId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">السبب</dt>
                    <dd>{entry.reason}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">التاريخ</dt>
                    <dd>{formatDateTime(entry.createdAt)}</dd>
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
