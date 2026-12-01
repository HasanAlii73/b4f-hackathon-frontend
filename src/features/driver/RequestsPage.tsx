import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { ErrorState } from '@/components/ErrorState'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import * as driverService from '@/services/driver/driverService'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import type { Request, RequestStatus } from '@/types/domain'
import { EmptyState, RequestStatusBadge, SelectField } from './common'
import { driverErrorMessage } from './errorMessages'
import { REQUEST_STATUS_LABELS, useAsyncData } from './helpers'

type StatusFilter = '' | RequestStatus
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: '', label: 'كل الحالات' },
  { value: 'pending', label: REQUEST_STATUS_LABELS.pending },
  { value: 'accepted', label: REQUEST_STATUS_LABELS.accepted },
  { value: 'rejected', label: REQUEST_STATUS_LABELS.rejected },
  { value: 'delivered', label: REQUEST_STATUS_LABELS.delivered },
  { value: 'cancelled', label: REQUEST_STATUS_LABELS.cancelled },
]

function whatsappUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, '')}`
}

export function RequestsPage() {
  const [searchParams] = useSearchParams()
  const initialStatus =
    STATUS_OPTIONS.find((option) => option.value === searchParams.get('status'))?.value ?? 'pending'
  const [status, setStatus] = useState<StatusFilter>(initialStatus)
  const [tripId, setTripId] = useState(searchParams.get('tripId') ?? '')
  const data = useAsyncData(
    () =>
      Promise.all([
        driverService.getIncomingRequests({
          status: status || undefined,
          tripId: tripId || undefined,
        }),
        driverService.getMyTrips(),
      ]),
    [status, tripId],
  )
  const [action, setAction] = useState<{
    id: string
    status: 'accepted' | 'rejected' | 'cancelled'
  } | null>(null)
  const [requestToCancel, setRequestToCancel] = useState<Request | null>(null)
  const [cancelError, setCancelError] = useState('')
  const [actionError, setActionError] = useState('')

  const requests = data.data?.[0] ?? []
  const trips = data.data?.[1] ?? []
  const tripsById = new Map(trips.map((trip) => [trip.id, trip]))

  async function respond(requestId: string, nextStatus: 'accepted' | 'rejected') {
    setAction({ id: requestId, status: nextStatus })
    setActionError('')
    try {
      await driverService.updateRequestStatus(requestId, { status: nextStatus })
      await data.reload()
    } catch (error) {
      setActionError(driverErrorMessage(error))
    } finally {
      setAction(null)
    }
  }

  async function cancelRequest() {
    if (!requestToCancel || action !== null) return
    setAction({ id: requestToCancel.id, status: 'cancelled' })
    setCancelError('')
    try {
      await driverService.cancelRequest(requestToCancel.id)
      setRequestToCancel(null)
    } catch (error) {
      setCancelError(driverErrorMessage(error))
      setAction(null)
      return
    }
    setAction(null)
    await Promise.allSettled([data.reload()])
  }

  if (data.loading && !data.data)
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الطلبات" />
      </Card>
    )
  if (data.error) return <ErrorState message={data.error} onRetry={() => void data.reload()} />

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="لوحة السائق"
        title="الطلبات الواردة"
        description="راجع طلبات الشاحنين واقبل أو ارفض مع إعادة فحص السعة."
      />

      <Card className="p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="الحالة"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="الرحلة"
            value={tripId}
            onChange={(event) => setTripId(event.target.value)}
          >
            <option value="">كل الرحلات</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.stops[0]?.cityName} ← {trip.stops[trip.stops.length - 1]?.cityName}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="mt-3 flex justify-end">
          <FilterLoadingStatus />
        </div>
      </Card>

      {actionError && <Alert>{actionError}</Alert>}

      {requests.length === 0 ? (
        <EmptyState title="لا توجد طلبات" description="جرّب تغيير الفلاتر أو انتظر طلبات جديدة." />
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id} className="card-hover p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <RequestStatusBadge status={request.status} />
                    <span className="text-xs text-muted">{formatDateTime(request.createdAt)}</span>
                  </div>
                  <div>
                    <p className="font-bold">{request.shipper.name}</p>
                    <p className="text-sm text-muted">
                      {request.productType} • {formatKg(request.weightKg)}
                    </p>
                  </div>
                  <p className="inline-flex items-center gap-2 rounded-lg border border-border-muted/40 bg-surface-dark/30 px-3 py-1.5 text-sm font-semibold">
                    {request.pickupStop.cityName}{' '}
                    <span className="text-muted" aria-hidden="true">
                      ←
                    </span>{' '}
                    {request.dropoffStop.cityName}
                  </p>
                  <p className="text-lg font-bold tabular-nums text-primary">
                    {formatSyp(request.totalPrice)}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  {request.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        loading={action?.id === request.id && action.status === 'accepted'}
                        disabled={action !== null}
                        onClick={() => respond(request.id, 'accepted')}
                      >
                        قبول
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={action?.id === request.id && action.status === 'rejected'}
                        disabled={action !== null}
                        onClick={() => respond(request.id, 'rejected')}
                      >
                        رفض
                      </Button>
                    </>
                  )}
                  {request.status === 'accepted' && request.shipper.phone && (
                    <ButtonLink
                      to={whatsappUrl(request.shipper.phone)}
                      target="_blank"
                      rel="noreferrer"
                      variant="secondary"
                      size="sm"
                    >
                      واتساب الشاحن
                    </ButtonLink>
                  )}
                  {request.status === 'accepted' && (
                    <ButtonLink to={`/driver/requests/${request.id}/deliver`} size="sm">
                      تأكيد التسليم
                    </ButtonLink>
                  )}
                  {request.status === 'delivered' && (
                    <ButtonLink
                      to={`/driver/requests/${request.id}/deliver`}
                      variant="secondary"
                      size="sm"
                    >
                      عرض التقييم
                    </ButtonLink>
                  )}
                  {request.status === 'accepted' &&
                    tripsById.get(request.tripId)?.status === 'scheduled' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={action !== null}
                        onClick={() => {
                          setCancelError('')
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
        title="إلغاء الطلب المقبول"
        description="هل أنت متأكد من إلغاء هذا الطلب؟ ستصبح الحمولة متاحة مجددًا."
        confirmLabel="تأكيد الإلغاء"
        error={cancelError}
        loading={action?.id === requestToCancel?.id && action?.status === 'cancelled'}
        onConfirm={() => void cancelRequest()}
        onCancel={() => {
          if (action !== null) return
          setRequestToCancel(null)
          setCancelError('')
        }}
      />
    </div>
  )
}
