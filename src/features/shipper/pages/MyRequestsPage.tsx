import { useState } from 'react'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { ErrorState } from '@/components/ErrorState'
import { EmptyState } from '@/components/EmptyState'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import { PageHeader } from '@/components/PageHeader'
import { PriceTag } from '@/components/PriceTag'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getErrorMessage } from '@/lib/errors'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'
import type { Request, RequestStatus } from '@/types/domain'

type StatusFilter = '' | RequestStatus

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: '', label: 'الكل' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'accepted', label: 'مقبول' },
  { value: 'rejected', label: 'مرفوض' },
  { value: 'delivered', label: 'تم التسليم' },
  { value: 'cancelled', label: 'ملغى' },
]

export function MyRequestsPage() {
  const [status, setStatus] = useState<StatusFilter>('')
  const [requestToCancel, setRequestToCancel] = useState<Request | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const requests = useAsyncData(async () => {
    const items = await shipperService.getMyRequests(status ? { status } : undefined)
    const tripIds = [
      ...new Set(items.filter((request) => request.status === 'accepted').map((r) => r.tripId)),
    ]
    const trips = await Promise.all(tripIds.map((tripId) => shipperService.getTrip(tripId)))
    const tripsById = new Map(trips.map((trip) => [trip.id, trip]))
    const cancellableAcceptedRequestIds = new Set(
      items
        .filter((request) => {
          if (request.status !== 'accepted') return false
          const trip = tripsById.get(request.tripId)
          return trip?.status === 'scheduled' && Date.parse(trip.departureTime) > Date.now()
        })
        .map((request) => request.id),
    )
    return { items, cancellableAcceptedRequestIds }
  }, [status])

  const requestItems = requests.data?.items ?? []

  function canCancel(request: Request) {
    if (request.status === 'pending') return true
    return (
      request.status === 'accepted' &&
      requests.data?.cancellableAcceptedRequestIds.has(request.id) === true
    )
  }

  async function cancelRequest() {
    if (!requestToCancel || cancelling) return
    setCancelling(true)
    setCancelError(null)

    try {
      await shipperService.cancelRequest(requestToCancel.id)
      setRequestToCancel(null)
    } catch (error) {
      setCancelError(getErrorMessage(error))
      setCancelling(false)
      return
    }

    setCancelling(false)
    await Promise.allSettled([requests.reload()])
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="لوحة الشاحن"
        title="طلباتي"
        description="متابعة طلباتك على الشاحنات المسافرة."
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

      {requests.loading && !requests.data ? (
        <Card className="flex min-h-64 items-center justify-center p-6">
          <TruckLoader size={120} label="جارٍ تحميل الطلبات" />
        </Card>
      ) : requests.error ? (
        <ErrorState message={requests.error} onRetry={() => void requests.reload()} />
      ) : requestItems.length === 0 ? (
        <EmptyState
          title="لا توجد طلبات"
          description="أنشئ حمولة واعرض الشاحنات المناسبة لتظهر طلباتك هنا."
        />
      ) : (
        <div className="space-y-4">
          {requestItems.map((request) => (
            <Card key={request.id} className="card-hover p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={request.status} />
                    <span className="text-xs text-muted">{formatDateTime(request.createdAt)}</span>
                  </div>
                  <div>
                    <p className="font-bold">{request.productType}</p>
                    <p className="text-sm tabular-nums text-muted">{formatKg(request.weightKg)}</p>
                  </div>
                  <p className="inline-flex items-center gap-2 rounded-lg border border-border-muted/40 bg-surface-dark/30 px-3 py-1.5 text-sm font-semibold">
                    {request.pickupStop.cityName}{' '}
                    <span className="text-muted" aria-hidden="true">
                      ←
                    </span>{' '}
                    {request.dropoffStop.cityName}
                  </p>
                  <dl className="grid grid-cols-2 gap-2.5 text-sm">
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">وقت الاستلام</dt>
                      <dd className="mt-0.5 font-semibold">
                        {formatDateTime(request.pickupStop.expectedTime)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">السائق</dt>
                      <dd className="mt-0.5 font-semibold">
                        {request.driver.name}
                        <span className="ms-2 text-xs font-normal text-muted">
                          {request.driver.ratingAvg === null
                            ? 'بدون تقييم'
                            : `تقييم ${request.driver.ratingAvg} (${request.driver.ratingCount})`}
                        </span>
                      </dd>
                    </div>
                  </dl>
                  <PriceTag amount={request.totalPrice} />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <ButtonLink to={`/shipper/requests/${request.id}`} size="sm">
                    التفاصيل
                  </ButtonLink>
                  {canCancel(request) && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setCancelError(null)
                        setRequestToCancel(request)
                      }}
                    >
                      إلغاء الطلب
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={requestToCancel !== null}
        title="إلغاء الطلب"
        description="هل أنت متأكد من إلغاء هذا الطلب؟ ستصبح الحمولة متاحة مجددًا."
        confirmLabel="تأكيد الإلغاء"
        error={cancelError}
        loading={cancelling}
        onConfirm={() => void cancelRequest()}
        onCancel={() => {
          if (cancelling) return
          setRequestToCancel(null)
          setCancelError(null)
        }}
      />
    </div>
  )
}
