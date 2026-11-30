import { useState } from 'react'
import { useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import * as driverService from '@/services/driver/driverService'
import { formatDateTime, formatKg } from '@/lib/format'
import { parseApiError } from '@/lib/errors'
import type { TripStatus } from '@/types/domain'
import { RouteLine, SegmentBar, StatusBadge } from './common'
import { driverErrorMessage } from './errorMessages'
import { formatNumber, useAsyncData } from './helpers'

type ActionStatus = Exclude<TripStatus, 'scheduled'>
const ACTIONS: Record<
  TripStatus,
  { status: ActionStatus; label: string; variant: 'primary' | 'secondary' }[]
> = {
  scheduled: [
    { status: 'in_progress', label: 'بدء الرحلة', variant: 'primary' },
    { status: 'cancelled', label: 'إلغاء الرحلة', variant: 'secondary' },
  ],
  in_progress: [{ status: 'completed', label: 'إنهاء الرحلة', variant: 'primary' }],
  completed: [],
  cancelled: [],
}

export function TripDetailsPage() {
  const { id } = useParams()
  const tripId = id ?? ''
  const trip = useAsyncData(() => driverService.getTrip(tripId), [tripId])
  const [actionError, setActionError] = useState('')
  const [hasUndeliveredRequests, setHasUndeliveredRequests] = useState(false)
  const [busy, setBusy] = useState<ActionStatus | null>(null)

  async function changeStatus(status: ActionStatus) {
    if (!tripId) return
    if (status === 'cancelled' && !window.confirm('هل أنت متأكد من إلغاء الرحلة؟')) return
    setBusy(status)
    setActionError('')
    setHasUndeliveredRequests(false)
    try {
      await driverService.updateTripStatus(tripId, { status })
      await trip.reload()
    } catch (error) {
      setHasUndeliveredRequests(
        status === 'completed' && parseApiError(error).code === 'TRIP_HAS_UNDELIVERED_REQUESTS',
      )
      setActionError(driverErrorMessage(error))
    } finally {
      setBusy(null)
    }
  }

  if (!id) return <Alert>معرّف الرحلة غير موجود</Alert>
  if (trip.loading)
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الرحلة" />
      </Card>
    )
  if (trip.error) return <ErrorState message={trip.error} onRetry={() => void trip.reload()} />
  const data = trip.data
  if (!data) return <Alert>الرحلة غير موجودة</Alert>

  const actions = ACTIONS[data.status]
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={data.status} />
            {data.returnOfTripId && (
              <span className="rounded-full bg-surface-dark px-3 py-1 text-xs font-bold text-muted">
                رحلة عودة
              </span>
            )}
          </div>
          <RouteLine stops={data.stops.map((stop) => ({ cityName: stop.cityName }))} />
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted">المغادرة</dt>
              <dd className="font-semibold">{formatDateTime(data.departureTime)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">الشاحنة</dt>
              <dd className="font-semibold">{data.truck.plateNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">السعة</dt>
              <dd className="font-semibold">{formatKg(data.capacityKg)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">سعر الكيلو</dt>
              <dd className="font-semibold">{formatNumber(data.pricePerKg)} ل.س</dd>
            </div>
          </dl>
        </div>
        <ButtonLink to="/driver/trips" variant="secondary" size="sm">
          رجوع للرحلات
        </ButtonLink>
      </div>

      {actionError && (
        <Alert>
          <p>{actionError}</p>
          {hasUndeliveredRequests && (
            <ButtonLink
              to={`/driver/requests?status=accepted&tripId=${encodeURIComponent(tripId)}`}
              variant="secondary"
              size="sm"
              className="mt-3"
            >
              عرض الطلبات المقبولة لهذه الرحلة
            </ButtonLink>
          )}
        </Alert>
      )}
      {actions.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {actions.map((action) => (
            <Button
              key={action.status}
              variant={action.variant}
              size="lg"
              loading={busy === action.status}
              disabled={busy !== null}
              onClick={() => changeStatus(action.status)}
              className="w-full sm:w-auto"
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}

      <Card className="p-5">
        <h2 className="mb-4 font-bold">محطات الرحلة</h2>
        <ol className="space-y-3">
          {data.stops.map((stop) => (
            <li
              key={stop.id}
              className="flex items-center gap-3 rounded-xl border border-border-muted bg-surface-dark p-3"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {stop.order + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{stop.cityName}</p>
                <p className="text-xs text-muted">{formatDateTime(stop.expectedTime)}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 font-bold">السعة على المقاطع</h2>
        <div className="space-y-3">
          {data.segments.map((segment, index) => (
            <SegmentBar
              key={`${segment.fromOrder}-${segment.toOrder}-${index}`}
              fromCityName={segment.fromCityName}
              toCityName={segment.toCityName}
              usedKg={segment.usedKg}
              remainingKg={segment.remainingKg}
            />
          ))}
        </div>
      </Card>
    </div>
  )
}
