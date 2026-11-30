import { useState } from 'react'
import { useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { PriceTag } from '@/components/PriceTag'
import { StatusBadge } from '@/components/StatusBadge'
import { RequestRatingPanel } from '@/features/ratings/RequestRatingPanel'
import { getErrorMessage } from '@/lib/errors'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'
import type { CreateRatingPayload, Request, RatingResponse } from '@/types/domain'

export function RequestDetailsPage() {
  const { id } = useParams()
  const [refreshedRequest, setRefreshedRequest] = useState<{
    id: string
    request: Request
  } | null>(null)
  const [refreshError, setRefreshError] = useState('')
  const request = useAsyncData(
    () => (id ? shipperService.getRequest(id) : Promise.reject(new Error('معرّف الطلب غير صالح'))),
    [id],
  )
  const currentRequest =
    refreshedRequest && refreshedRequest.id === id ? refreshedRequest.request : request.data

  if (request.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center">
        <TruckLoader size={120} label="جارٍ تحميل تفاصيل الطلب" />
      </Card>
    )
  }

  if (request.error || !currentRequest) {
    return (
      <div className="space-y-4">
        <ButtonLink to="/shipper/requests" variant="secondary">
          العودة إلى طلباتي
        </ButtonLink>
        <ErrorState
          message={request.error ?? 'تعذر تحميل تفاصيل الطلب'}
          onRetry={() => void request.reload()}
        />
      </div>
    )
  }

  async function submitRating(payload: CreateRatingPayload): Promise<RatingResponse> {
    if (!id) throw new Error('معرّف الطلب غير صالح')
    if (!currentRequest) throw new Error('تعذر تحميل تفاصيل الطلب')
    const savedRating = await shipperService.rateRequest(id, payload)
    const latestRequest: Request = {
      ...currentRequest,
      myRating: { score: savedRating.score, comment: savedRating.comment },
    }
    setRefreshedRequest({ id, request: latestRequest })
    setRefreshError('')
    try {
      const refreshed = await shipperService.getRequest(id)
      setRefreshedRequest({ id, request: refreshed })
    } catch (error) {
      setRefreshError(`تم حفظ تقييمك، لكن تعذر تحديث مراجعات الطلب: ${getErrorMessage(error)}`)
    }
    return savedRating
  }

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
        <ErrorState
          message="رمز التسليم غير متاح حاليًا. يرجى إعادة تحميل تفاصيل الطلب."
          onRetry={() => void request.reload()}
        />
      ) : null}

      {currentRequest.status === 'delivered' && (
        <>
          <Card className="border-primary/40">
            <p className="font-semibold text-primary">✓ تم التسليم</p>
            <p className="mt-2 text-sm text-muted">
              {currentRequest.deliveredAt
                ? formatDateTime(currentRequest.deliveredAt)
                : 'تاريخ التسليم غير متوفر'}
            </p>
          </Card>
          {refreshError && <Alert>{refreshError}</Alert>}
          <RequestRatingPanel
            myRating={currentRequest.myRating}
            otherRating={currentRequest.otherRating}
            otherPartyName={currentRequest.driver.name}
            onSubmit={submitRating}
          />
        </>
      )}
    </div>
  )
}
