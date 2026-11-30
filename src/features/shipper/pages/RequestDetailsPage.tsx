import { useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { PriceTag } from '@/components/PriceTag'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'

export function RequestDetailsPage() {
  const { id } = useParams()
  const request = useAsyncData(
    () =>
      id
        ? shipperService.getRequest(id)
        : Promise.reject(new Error('معرّف الطلب غير صالح')),
    [id],
  )

  if (request.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center">
        <TruckLoader size={120} label="جارٍ تحميل تفاصيل الطلب" />
      </Card>
    )
  }

  if (request.error || !request.data) {
    return (
      <div className="space-y-4">
        <ButtonLink to="/shipper/requests" variant="secondary">
          العودة إلى طلباتي
        </ButtonLink>
        <Alert>{request.error ?? 'تعذر تحميل تفاصيل الطلب'}</Alert>
        <Button variant="secondary" onClick={() => void request.reload()}>
          إعادة المحاولة
        </Button>
      </div>
    )
  }

  const currentRequest = request.data

  return (
    <div className="space-y-5">
      <ButtonLink to="/shipper/requests" variant="secondary">
        العودة إلى طلباتي
      </ButtonLink>

      <div>
        <h1 className="text-2xl font-bold">تفاصيل الطلب</h1>
        <p className="mt-2 text-sm text-muted">{currentRequest.productType}</p>
      </div>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge status={currentRequest.status} />
          <span className="text-sm text-muted">
            أُنشئ في {formatDateTime(currentRequest.createdAt)}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted">المسار</p>
            <p className="mt-1 font-semibold">
              {currentRequest.pickupStop.cityName}
              <span className="mx-2 text-muted" aria-hidden="true">
                ←
              </span>
              {currentRequest.dropoffStop.cityName}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">الوزن</p>
            <p className="mt-1 font-semibold">{formatKg(currentRequest.weightKg)}</p>
          </div>
          <div>
            <p className="text-sm text-muted">وقت الاستلام</p>
            <p className="mt-1 font-semibold">
              {formatDateTime(currentRequest.pickupStop.expectedTime)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">وقت التسليم المتوقع</p>
            <p className="mt-1 font-semibold">
              {formatDateTime(currentRequest.dropoffStop.expectedTime)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-muted pt-4">
          <span className="text-sm text-muted">السائق: {currentRequest.driver.name}</span>
          <PriceTag amount={currentRequest.totalPrice} />
        </div>
      </Card>

      {currentRequest.status === 'accepted' && currentRequest.deliveryCode ? (
        <Card className="border-primary/40 text-center">
          <p className="font-semibold">أعطِ هذا الرمز إلى مستلم الشحنة</p>
          <p className="mt-3 font-mono text-3xl font-bold tracking-[0.3em]" dir="ltr">
            {currentRequest.deliveryCode}
          </p>
        </Card>
      ) : currentRequest.status === 'accepted' ? (
        <Alert>رمز التسليم غير متاح حاليًا. يرجى إعادة تحميل تفاصيل الطلب.</Alert>
      ) : null}

      {currentRequest.status === 'delivered' && (
        <Card className="border-primary/40">
          <p className="font-semibold text-primary">✓ تم التسليم</p>
          <p className="mt-2 text-sm text-muted">
            {currentRequest.deliveredAt
              ? formatDateTime(currentRequest.deliveredAt)
              : 'تاريخ التسليم غير متوفر'}
          </p>
        </Card>
      )}
    </div>
  )
}
