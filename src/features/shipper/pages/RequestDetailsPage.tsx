import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonAnchor } from '@/components/ButtonAnchor'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { PriceTag } from '@/components/PriceTag'
import { RouteLine } from '@/components/RouteLine'
import { SegmentBar } from '@/components/SegmentBar'
import { StatusBadge } from '@/components/StatusBadge'
import { RequestRatingPanel } from '@/features/ratings/RequestRatingPanel'
import { getErrorMessage } from '@/lib/errors'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getErrorMessage, parseApiError } from '@/lib/errors'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import * as shipperService from '@/services/shipper/shipperService'
import type { Request, Trip } from '@/types/domain'

const AUTO_REFRESH_MS = 10_000
const AUTO_REFRESH_STATUSES = new Set(['pending', 'accepted'])

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border-muted bg-surface-dark p-3 text-sm text-foreground">
      {children}
    </div>
  )
}

export function RequestDetailsPage() {
  const { id } = useParams()
  const requestId = id ?? ''

  // keep the last good payload so background reloads never blank the page
  const lastRequest = useRef<{ id: string; data: Request } | null>(null)
  const request = useAsyncData<Request>(
    () =>
      shipperService
        .getRequest(requestId)
        .then((data) => {
          lastRequest.current = { id: requestId, data }
          return data
        })
        .catch((error: unknown) => {
          if (lastRequest.current?.id === requestId) return lastRequest.current.data
          throw error
        }),
    [requestId],
  )

  const status = request.data?.status
  const { reload } = request
  useEffect(() => {
    if (status === undefined || !AUTO_REFRESH_STATUSES.has(status)) return
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      void reload().catch(() => null)
    }, AUTO_REFRESH_MS)
    return () => clearInterval(interval)
  }, [status, reload])

  const cities = useAsyncData(() => shipperService.getCities(), [])
  const tripId = request.data?.tripId ?? null
  const trip = useAsyncData<Trip | null>(
    () => (tripId ? shipperService.getTrip(tripId) : Promise.resolve(null)),
    [tripId],
  )

  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [copyMessage, setCopyMessage] = useState<string | null>(null)

  const ratingName = useId()
  const commentId = useId()
  const [ratingScore, setRatingScore] = useState<number | null>(null)
  const [ratingComment, setRatingComment] = useState('')
  const [ratingError, setRatingError] = useState<string | null>(null)
  const [ratingSubmitting, setRatingSubmitting] = useState(false)

  async function handleCancel() {
    setCancelling(true)
    setActionError(null)
    try {
      await shipperService.cancelRequest(requestId)
      setConfirmingCancel(false)
      await reload()
    } catch (error) {
      setActionError(getErrorMessage(error))
      if (parseApiError(error).code === 'INVALID_STATUS_TRANSITION') {
        await reload().catch(() => null)
      }
    } finally {
      setCancelling(false)
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopyMessage('تم نسخ الرمز')
    } catch {
      setCopyMessage('تعذر النسخ، انسخ الرمز يدويًا')
    }
  }

  async function handleRate() {
    if (ratingScore === null) return
    setRatingSubmitting(true)
    setRatingError(null)
    try {
      await shipperService.rateRequest(requestId, {
        score: ratingScore,
        ...(ratingComment.trim() ? { comment: ratingComment.trim() } : {}),
      })
      await reload()
    } catch (error) {
      setRatingError(getErrorMessage(error))
    } finally {
      setRatingSubmitting(false)
    }
  }

  if (!id) return <Alert>معرّف الطلب غير موجود</Alert>

  if (request.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الطلب" />
      </Card>
    )
  }

  if (request.error) {
    return (
      <div className="space-y-3">
        <Alert>{request.error}</Alert>
        <Button variant="secondary" onClick={() => void reload()}>
          إعادة المحاولة
        </Button>
      </div>
    )
  }

  const data = request.data
  if (!data) return <Alert>الطلب غير موجود</Alert>

  const driverPhone = data.driver.phone
  const deliveryCode = data.deliveryCode
  const whatsappMessage = `مرحبًا، لديّ طلب رقم ${data.id}: ${data.productType} بوزن ${formatKg(data.weightKg)} من ${data.pickupStop.cityName} إلى ${data.dropoffStop.cityName}.`

  const timeline = [
    { at: data.createdAt, label: 'تم إنشاء الطلب' },
    ...(data.acceptedAt ? [{ at: data.acceptedAt, label: 'وافق السائق' }] : []),
    ...(data.deliveredAt ? [{ at: data.deliveredAt, label: 'تم التسليم' }] : []),
  ]

  return (
    <div className="space-y-5">
      <div>
        <ButtonLink to="/shipper/requests" variant="secondary" size="sm" className="mb-4">
          رجوع إلى طلباتي
        </ButtonLink>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">تفاصيل الطلب</h1>
          <StatusBadge status={data.status} />
          <Button variant="secondary" size="sm" className="ms-auto" onClick={() => void reload()}>
            تحديث
          </Button>
        </div>
      </div>

      {data.status === 'pending' && <Notice>بانتظار موافقة السائق</Notice>}
      {data.status === 'accepted' && <Notice>وافق السائق على طلبك، تواصل معه عبر واتساب</Notice>}
      {data.status === 'rejected' && (
        <Notice>
          <p>رفض السائق الطلب</p>
          <div className="mt-3">
            <ButtonLink to={`/shipper/loads/${data.loadId}/matches`} size="sm">
              اختيار شاحنة أخرى
            </ButtonLink>
          </div>
        </Notice>
      )}
      {data.status === 'cancelled' && <Notice>تم إلغاء الطلب</Notice>}
      {data.status === 'delivered' && (
        <Notice>
          تم تسليم الحمولة
          {data.deliveredAt && (
            <span className="ms-2 text-xs text-muted">{formatDateTime(data.deliveredAt)}</span>
          )}
        </Notice>
      )}

      {actionError && <Alert>{actionError}</Alert>}

      <Card className="p-5">
        <h2 className="mb-4 font-bold">ملخص الطلب</h2>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">المنتج</dt>
            <dd className="font-semibold">{data.productType}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">الوزن</dt>
            <dd className="font-semibold">{formatKg(data.weightKg)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">الاستلام — {data.pickupStop.cityName}</dt>
            <dd className="font-semibold">{formatDateTime(data.pickupStop.expectedTime)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">التسليم — {data.dropoffStop.cityName}</dt>
            <dd className="font-semibold">{formatDateTime(data.dropoffStop.expectedTime)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-bold">تفاصيل السعر</h2>
        <p className="text-sm">
          {formatSyp(data.pricePerKg)} × {formatKg(data.weightKg)} ={' '}
          <PriceTag amount={data.totalPrice} />
        </p>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-bold">السائق</h2>
        <div className="space-y-3 text-sm">
          <p className="font-semibold">
            {data.driver.name}
            <span className="ms-2 text-xs font-normal text-muted">
              {data.driver.ratingAvg === null
                ? 'بدون تقييم'
                : `تقييم ${data.driver.ratingAvg} (${data.driver.ratingCount})`}
            </span>
          </p>
          {driverPhone !== null ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span dir="ltr" className="select-text font-semibold">
                {driverPhone}
              </span>
              <ButtonAnchor
                href={buildWhatsAppLink(driverPhone, whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
              >
                تواصل مع السائق عبر واتساب
              </ButtonAnchor>
            </div>
          ) : (
            <p className="text-muted">يظهر رقم السائق بعد موافقته على الطلب</p>
          )}
        </div>
      </Card>

      {data.status === 'accepted' &&
        (deliveryCode !== null ? (
          <Card className="p-5">
            <h2 className="mb-4 font-bold">رمز التسليم</h2>
            <p dir="ltr" className="text-center text-4xl font-bold tracking-widest tabular-nums">
              {deliveryCode}
            </p>
            <p className="mt-3 text-center text-sm text-muted">
              سلّم هذا الرمز للمستلم فقط، وسيعطيه المستلم للسائق عند وصول الحمولة
            </p>
            <div className="mt-4 flex flex-col items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void handleCopyCode(deliveryCode)}
              >
                نسخ الرمز
              </Button>
              <p aria-live="polite" className="text-sm text-muted">
                {copyMessage}
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            <Alert>رمز التسليم غير متاح حاليًا. يرجى إعادة تحميل تفاصيل الطلب.</Alert>
            <Button variant="secondary" onClick={() => void reload()}>
              إعادة المحاولة
            </Button>
          </div>
        ))}

      {data.status === 'pending' && (
        <Card className="p-5">
          {confirmingCancel ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm">هل تريد إلغاء الطلب؟</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setConfirmingCancel(false)}>
                  تراجع
                </Button>
                <Button onClick={() => void handleCancel()} loading={cancelling}>
                  نعم، إلغاء
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setConfirmingCancel(true)}>
              إلغاء الطلب
            </Button>
          )}
        </Card>
      )}

      <Card className="p-5">
        <h2 className="mb-4 font-bold">المراحل</h2>
        <ol className="space-y-3">
          {timeline.map((entry) => (
            <li
              key={entry.label}
              className="flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between"
            >
              <span className="font-semibold">{entry.label}</span>
              <span className="text-xs text-muted">{formatDateTime(entry.at)}</span>
            </li>
          ))}
        </ol>
      </Card>

      {trip.data && (
        <Card className="p-5">
          <h2 className="mb-4 font-bold">مسار الشاحنة</h2>
          <RouteLine
            cities={cities.data ?? []}
            highlightCityIds={[data.pickupStop.cityId, data.dropoffStop.cityId]}
            stopCityIds={trip.data.stops.map((stop) => stop.cityId)}
          />
          <SegmentBar
            className="mt-4"
            segments={trip.data.segments}
            capacityKg={trip.data.capacityKg}
            highlightFromOrder={data.pickupStop.order}
            highlightToOrder={data.dropoffStop.order - 1}
          />
        </Card>
      )}

      {data.status === 'delivered' && (
        <Card className="p-5">
          <h2 className="mb-4 font-bold">تقييم الطلب</h2>
          {data.myRating ? (
            <div className="space-y-1 text-sm">
              <p className="font-semibold">تقييمك: {data.myRating.score} من 5</p>
              {data.myRating.comment && <p className="text-muted">{data.myRating.comment}</p>}
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                void handleRate()
              }}
            >
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-semibold">التقييم</legend>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <label
                      key={score}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm ${
                        ratingScore === score
                          ? 'border-primary bg-primary/15 font-semibold text-foreground'
                          : 'border-border-muted text-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name={ratingName}
                        value={score}
                        checked={ratingScore === score}
                        onChange={() => setRatingScore(score)}
                        className="accent-primary"
                      />
                      {score}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={commentId} className="text-sm font-semibold">
                  تعليق <span className="text-xs font-normal text-muted">(اختياري)</span>
                </label>
                <textarea
                  id={commentId}
                  value={ratingComment}
                  onChange={(event) => setRatingComment(event.target.value)}
                  maxLength={300}
                  rows={3}
                  placeholder="شاركنا رأيك في التعامل مع السائق"
                  className="w-full rounded-lg border border-border bg-surface-dark px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
              {ratingError && <Alert>{ratingError}</Alert>}
              <Button type="submit" loading={ratingSubmitting} disabled={ratingScore === null}>
                إرسال التقييم
              </Button>
            </form>
          )}
        </Card>
      )}
    </div>
  )
}
