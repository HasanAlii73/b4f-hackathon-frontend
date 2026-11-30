import { useState } from 'react'
import { Card } from '@/components/Card'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime } from '@/lib/format'
import { deleteRating, listRatings } from '@/services/admin/adminService'
import { getAdminErrorMessages } from '../adminErrors'
import type { AdminRating } from '@/types'
import { AdminErrorState } from '../components/AdminErrorState'
import { Button } from '@/components/Button'
import { ConfirmActionDialog } from '../components/ConfirmActionDialog'
import { DataTable, type DataTableColumn } from '../components/DataTable'
import { Pagination } from '../components/Pagination'
import { ResultsSummary } from '../components/ResultsSummary'
import { RoleBadge } from '../components/UserBadges'
import { useAdminData } from '../components/useAdminData'
import { useUrlState } from '../components/useUrlState'
import { parseLimit, parsePage } from '../adminQuery'

function scoreLabel(rating: AdminRating) {
  return `${rating.score}/5`
}

export function AdminRatingsPage() {
  const { getParam, setParams } = useUrlState()
  const [action, setAction] = useState<AdminRating | null>(null)
  const [actionError, setActionError] = useState<string[] | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const query = {
    requestId: getParam('requestId') || undefined,
    fromUserId: getParam('fromUserId') || undefined,
    toUserId: getParam('toUserId') || undefined,
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listRatings(query), [queryKey])

  const columns: DataTableColumn<AdminRating>[] = [
    {
      id: 'from',
      header: 'المقيّم',
      render: (rating) => (
        <div className="space-y-1">
          <p className="font-semibold">{rating.fromUser.name}</p>
          <RoleBadge role={rating.fromUser.role} />
        </div>
      ),
    },
    {
      id: 'to',
      header: 'المُقيَّم',
      render: (rating) => (
        <div className="space-y-1">
          <p className="font-semibold">{rating.toUser.name}</p>
          <RoleBadge role={rating.toUser.role} />
        </div>
      ),
    },
    { id: 'score', header: 'التقييم', render: scoreLabel },
    {
      id: 'comment',
      header: 'التعليق',
      render: (rating) => rating.comment ?? '—',
    },
    {
      id: 'created',
      header: 'التاريخ',
      render: (rating) => formatDateTime(rating.createdAt),
    },
    {
      id: 'actions',
      header: 'الإجراء',
      render: (rating) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setAction(rating)
            setActionError(null)
          }}
        >
          حذف
        </Button>
      ),
    },
  ]

  async function confirmDelete(reason: string) {
    if (!action) return
    setActionLoading(true)
    setActionError(null)
    try {
      await deleteRating(action.id, { reason })
      setAction(null)
      setNotice('تم حذف التقييم')
      await reload()
    } catch (err) {
      setActionError(getAdminErrorMessages(err))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">التقييمات</h1>
        <p className="mt-2 text-sm text-muted">مراجعة تقييمات الطلبات المسلّمة.</p>
      </div>

      {notice && (
        <div aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      <Card className="space-y-4 p-4">
        <ResultsSummary total={data?.total ?? 0} page={query.page} limit={query.limit} loading={loading} />

        {error ? (
          <AdminErrorState error={error} onRetry={() => void reload()} />
        ) : loading && !data ? (
          <div className="flex justify-center py-10">
            <TruckLoader size={120} label="جارٍ تحميل التقييمات" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(rating) => rating.id}
            caption="قائمة التقييمات"
            loading={loading}
            emptyTitle="لا توجد تقييمات"
            emptyMessage="لا توجد تقييمات مطابقة للفلاتر."
            renderCard={(rating) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">
                    {rating.fromUser.name} → {rating.toUser.name}
                  </p>
                  <span className="text-sm font-bold">{scoreLabel(rating)}</span>
                </div>
                <p className="text-sm text-muted">{rating.comment ?? '—'}</p>
                <p className="text-xs text-muted">{formatDateTime(rating.createdAt)}</p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setAction(rating)
                    setActionError(null)
                  }}
                >
                  حذف التقييم
                </Button>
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

      <ConfirmActionDialog
        open={action !== null}
        title="حذف التقييم"
        description="سيتم حذف هذا التقييم نهائيًا وإعادة حساب تقييم المستخدم تلقائيًا. لا يمكن التراجع."
        confirmLabel="حذف"
        affected={
          action && (
            <div className="space-y-1">
              <p className="font-semibold">
                {action.fromUser.name} → {action.toUser.name}
              </p>
              <p className="text-sm">{scoreLabel(action)}</p>
              {action.comment && <p className="text-xs text-muted">{action.comment}</p>}
            </div>
          )
        }
        error={actionError}
        loading={actionLoading}
        onConfirm={(reason) => void confirmDelete(reason)}
        onCancel={() => {
          setAction(null)
          setActionError(null)
        }}
      />
    </div>
  )
}
