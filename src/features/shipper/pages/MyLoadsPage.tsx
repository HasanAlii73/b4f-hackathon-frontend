import { useState } from 'react'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { ErrorState } from '@/components/ErrorState'
import { EmptyState } from '@/components/EmptyState'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getErrorMessage } from '@/lib/errors'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'
import type { Load, LoadStatus } from '@/types/domain'

type StatusFilter = '' | LoadStatus

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: '', label: 'الكل' },
  { value: 'open', label: 'متاحة' },
  { value: 'matched', label: 'تمت المطابقة' },
  { value: 'delivered', label: 'تم التسليم' },
  { value: 'cancelled', label: 'ملغاة' },
]

export function MyLoadsPage() {
  const [status, setStatus] = useState<StatusFilter>('')
  const [loadToCancel, setLoadToCancel] = useState<Load | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const loads = useAsyncData(
    () => shipperService.getMyLoads(status ? { status } : undefined),
    [status],
  )

  async function cancelLoad() {
    if (!loadToCancel || cancelling) return
    setCancelling(true)
    setCancelError(null)

    try {
      await shipperService.cancelLoad(loadToCancel.id)
      setLoadToCancel(null)
    } catch (error) {
      setCancelError(getErrorMessage(error))
      setCancelling(false)
      return
    }

    setCancelling(false)
    await Promise.allSettled([loads.reload()])
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="لوحة الشاحن"
        title="حمولاتي"
        description="أضف حمولاتك وتابع حالتها ومطابقتها مع الشاحنات."
        actions={
          <ButtonLink to="/shipper/loads/new" size="lg">
            إضافة حمولة
          </ButtonLink>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div
          className="flex flex-wrap gap-2 rounded-xl border border-border-muted/40 bg-surface/40 p-2"
          role="group"
          aria-label="تصفية حسب الحالة"
        >
          {STATUS_FILTERS.map((filter) => (
            <Button
              key={filter.value || 'all'}
              type="button"
              size="sm"
              variant={status === filter.value ? 'primary' : 'ghost'}
              aria-pressed={status === filter.value}
              onClick={() => setStatus(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
        <FilterLoadingStatus />
      </div>

      {loads.loading && !loads.data ? (
        <Card className="flex min-h-64 items-center justify-center p-6">
          <TruckLoader size={120} label="جارٍ تحميل الحمولات" />
        </Card>
      ) : loads.error ? (
        <ErrorState message={loads.error} onRetry={() => void loads.reload()} />
      ) : (loads.data ?? []).length === 0 ? (
        <EmptyState
          title="لا توجد حمولات"
          description="أضف حمولة جديدة لتبدأ بمطابقتها مع الشاحنات المسافرة."
          action={
            <ButtonLink to="/shipper/loads/new" size="lg">
              إضافة حمولة
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-4">
          {(loads.data ?? []).map((load) => (
            <Card key={load.id} className="card-hover p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={load.status} />
                  </div>
                  <div>
                    <p className="text-lg font-bold">{load.productType}</p>
                    <p className="text-sm tabular-nums text-muted">{formatKg(load.weightKg)}</p>
                  </div>
                  <p className="inline-flex items-center gap-2 rounded-lg border border-border-muted/40 bg-surface-dark/30 px-3 py-1.5 text-sm font-semibold">
                    {load.pickupCityName}{' '}
                    <span className="text-muted" aria-hidden="true">
                      ←
                    </span>{' '}
                    {load.dropoffCityName}
                  </p>
                  <dl className="grid grid-cols-2 gap-2.5 text-sm">
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">وقت الجاهزية</dt>
                      <dd className="mt-0.5 font-semibold">{formatDateTime(load.readyTime)}</dd>
                    </div>
                  </dl>
                  {load.notes && <p className="text-sm text-muted">{load.notes}</p>}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  {load.status === 'open' && (
                    <ButtonLink to={`/shipper/loads/${load.id}/matches`} size="sm">
                      عرض الشاحنات المناسبة
                    </ButtonLink>
                  )}
                  {load.status === 'open' && load.activeRequestId === null && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setCancelError(null)
                        setLoadToCancel(load)
                      }}
                    >
                      إلغاء الحمولة
                    </Button>
                  )}
                  {load.activeRequestId && (
                    <ButtonLink
                      to={`/shipper/requests/${load.activeRequestId}`}
                      variant="secondary"
                      size="sm"
                    >
                      عرض الطلب
                    </ButtonLink>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={loadToCancel !== null}
        title="إلغاء الحمولة"
        description="هل أنت متأكد من إلغاء هذه الحمولة؟ لن تعود متاحة للمطابقة."
        confirmLabel="تأكيد الإلغاء"
        error={cancelError}
        loading={cancelling}
        onConfirm={() => void cancelLoad()}
        onCancel={() => {
          if (cancelling) return
          setLoadToCancel(null)
          setCancelError(null)
        }}
      />
    </div>
  )
}
