import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { Input } from '@/components/Input'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { RequestRatingPanel } from '@/features/ratings/RequestRatingPanel'
import * as driverService from '@/services/driver/driverService'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import { EmptyState, RequestStatusBadge } from './common'
import { driverErrorMessage } from './errorMessages'
import { useAsyncData } from './helpers'
import type { CreateRatingPayload, RatingResponse, Request } from '@/types/domain'

function whatsappUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, '')}`
}

export function DeliverPage() {
  const { id } = useParams()
  const requestId = id ?? ''
  const request = useAsyncData(() => driverService.getRequest(requestId), [requestId])
  const [refreshedRequest, setRefreshedRequest] = useState<{
    id: string
    request: Request
  } | null>(null)
  const [refreshError, setRefreshError] = useState('')
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError('')
    if (!/^\d{6}$/.test(code)) {
      setCodeError('أدخل رمزًا مكوّنًا من 6 أرقام')
      return
    }
    setCodeError('')
    setSubmitting(true)
    try {
      await driverService.deliverRequest(requestId, { deliveryCode: code })
      setCode('')
      await request.reload()
    } catch (error) {
      setSubmitError(driverErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function submitRating(payload: CreateRatingPayload): Promise<RatingResponse> {
    const savedRating = await driverService.rateRequest(requestId, payload)
    if (!request.data) return savedRating

    setRefreshedRequest({
      id: requestId,
      request: {
        ...request.data,
        myRating: { score: savedRating.score, comment: savedRating.comment },
      },
    })
    setRefreshError('')
    try {
      const refreshed = await driverService.getRequest(requestId)
      setRefreshedRequest({ id: requestId, request: refreshed })
    } catch (error) {
      setRefreshError(`تم حفظ تقييمك، لكن تعذر تحديث مراجعات الطلب: ${driverErrorMessage(error)}`)
    }
    return savedRating
  }

  if (!id) return <Alert>معرّف الطلب غير موجود</Alert>
  if (request.loading)
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الطلب" />
      </Card>
    )
  if (request.error)
    return <ErrorState message={request.error} onRetry={() => void request.reload()} />
  const data = refreshedRequest?.id === requestId ? refreshedRequest.request : request.data
  if (!data) return <Alert>الطلب غير موجود</Alert>

  if (data.status === 'delivered') {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <EmptyState
          title="تم التسليم"
          description="سُجّل هذا الطلب كمُسلَّم بنجاح."
          action={
            <ButtonLink to="/driver/requests" variant="secondary">
              رجوع للطلبات
            </ButtonLink>
          }
        />
        {refreshError && <Alert>{refreshError}</Alert>}
        <RequestRatingPanel
          myRating={data.myRating}
          otherRating={data.otherRating}
          otherPartyName={data.shipper.name}
          onSubmit={submitRating}
        />
      </div>
    )
  }
  if (data.status !== 'accepted') {
    return <Alert>لا يمكن تأكيد التسليم إلا بعد قبول الطلب.</Alert>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="لوحة السائق"
        title="تأكيد التسليم"
        description="أدخل رمز التسليم الذي أعطاه المستلم."
        actions={<RequestStatusBadge status={data.status} />}
      />

      <Card className="p-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">الشاحن</dt>
            <dd className="mt-0.5 font-semibold">{data.shipper.name}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">المنتج</dt>
            <dd className="mt-0.5 font-semibold">
              {data.productType} • {formatKg(data.weightKg)}
            </dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">الاستلام</dt>
            <dd className="mt-0.5 font-semibold">{data.pickupStop.cityName}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">التسليم</dt>
            <dd className="mt-0.5 font-semibold">{data.dropoffStop.cityName}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">السعر</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{formatSyp(data.totalPrice)}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">وقت الطلب</dt>
            <dd className="mt-0.5 font-semibold">{formatDateTime(data.createdAt)}</dd>
          </div>
        </dl>
        {data.shipper.phone && (
          <div className="mt-4">
            <ButtonLink
              to={whatsappUrl(data.shipper.phone)}
              target="_blank"
              rel="noreferrer"
              variant="secondary"
              size="sm"
            >
              واتساب الشاحن
            </ButtonLink>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {submitError && <Alert>{submitError}</Alert>}
          <Input
            label="رمز التسليم"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            dir="ltr"
            className="h-14 text-center text-2xl font-bold tracking-[0.45em] tabular-nums"
            error={codeError}
            required
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
              تأكيد التسليم
            </Button>
            <ButtonLink
              to="/driver/requests"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              إلغاء
            </ButtonLink>
          </div>
        </form>
      </Card>
    </div>
  )
}
