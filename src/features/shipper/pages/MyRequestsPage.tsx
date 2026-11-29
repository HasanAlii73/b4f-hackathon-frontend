import { useState } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { PriceTag } from '@/components/PriceTag'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'
import type { RequestStatus } from '@/types/domain'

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
  const requests = useAsyncData(
    () => shipperService.getMyRequests(status ? { status } : undefined),
    [status],
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">طلباتي</h1>
        <p className="mt-2 text-sm text-muted">متابعة طلباتك على الشاحنات المسافرة.</p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الحالة">
        {STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value || 'all'}
            type="button"
            size="sm"
            variant={status === filter.value ? 'primary' : 'secondary'}
            aria-pressed={status === filter.value}
            onClick={() => setStatus(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {requests.loading ? (
        <Card className="flex min-h-64 items-center justify-center p-6">
          <TruckLoader size={120} label="جارٍ تحميل الطلبات" />
        </Card>
      ) : requests.error ? (
        <div className="space-y-3">
          <Alert>{requests.error}</Alert>
          <Button variant="secondary" onClick={() => void requests.reload()}>
            إعادة المحاولة
          </Button>
        </div>
      ) : (requests.data ?? []).length === 0 ? (
        <EmptyState
          title="لا توجد طلبات"
          description="أنشئ حمولة واعرض الشاحنات المناسبة لتظهر طلباتك هنا."
        />
      ) : (
        <div className="space-y-4">
          {(requests.data ?? []).map((request) => (
            <Card key={request.id} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={request.status} />
                    <span className="text-xs text-muted">{formatDateTime(request.createdAt)}</span>
                  </div>
                  <div>
                    <p className="font-bold">{request.productType}</p>
                    <p className="text-sm text-muted">{formatKg(request.weightKg)}</p>
                  </div>
                  <p className="text-sm font-semibold">
                    {request.pickupStop.cityName}{' '}
                    <span className="text-muted" aria-hidden="true">
                      ←
                    </span>{' '}
                    {request.dropoffStop.cityName}
                  </p>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted">وقت الاستلام</dt>
                      <dd className="font-semibold">
                        {formatDateTime(request.pickupStop.expectedTime)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">السائق</dt>
                      <dd className="font-semibold">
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
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
