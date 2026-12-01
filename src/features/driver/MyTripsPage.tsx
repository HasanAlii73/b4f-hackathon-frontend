import { useState } from 'react'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import * as driverService from '@/services/driver/driverService'
import { formatDateTime, formatKg } from '@/lib/format'
import type { TripStatus } from '@/types/domain'
import { EmptyState, RouteLine, SelectField, StatusBadge } from './common'
import { TRIP_STATUS_LABELS, formatNumber, useAsyncData } from './helpers'

const STATUS_OPTIONS: { value: '' | TripStatus; label: string }[] = [
  { value: '', label: 'كل الحالات' },
  { value: 'scheduled', label: TRIP_STATUS_LABELS.scheduled },
  { value: 'in_progress', label: TRIP_STATUS_LABELS.in_progress },
  { value: 'completed', label: TRIP_STATUS_LABELS.completed },
  { value: 'cancelled', label: TRIP_STATUS_LABELS.cancelled },
]

export function MyTripsPage() {
  const [status, setStatus] = useState<'' | TripStatus>('')
  const trips = useAsyncData(() => driverService.getMyTrips(status || undefined), [status])

  if (trips.loading && !trips.data) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الرحلات" />
      </Card>
    )
  }
  if (trips.error) return <ErrorState message={trips.error} onRetry={() => void trips.reload()} />

  const list = trips.data ?? []
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="لوحة السائق"
        title="رحلاتي"
        description="متابعة رحلاتك مرتبة حسب وقت المغادرة."
        actions={
          <ButtonLink to="/driver/trips/new" size="lg">
            إضافة رحلة
          </ButtonLink>
        }
      />

      <div className="flex items-end gap-3">
        <SelectField
          label="تصفية حسب الحالة"
          value={status}
          onChange={(event) => setStatus(event.target.value as '' | TripStatus)}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value || 'all'} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <FilterLoadingStatus />
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="لا توجد رحلات"
          description="أنشئ رحلتك الأولى ليظهر للسائقين والشاحنين المناسبين."
          action={
            <ButtonLink to="/driver/trips/new" size="lg">
              أضف رحلة
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-4">
          {list.map((trip) => (
            <Card key={trip.id} className="card-hover p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={trip.status} />
                    {trip.returnOfTripId && (
                      <span className="rounded-full border border-border-muted/60 bg-surface-dark/70 px-3 py-1 text-xs font-bold text-muted">
                        رحلة عودة
                      </span>
                    )}
                  </div>
                  <RouteLine stops={trip.stops.map((stop) => ({ cityName: stop.cityName }))} />
                  <dl className="grid grid-cols-2 gap-2.5 text-sm sm:grid-cols-4">
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">المغادرة</dt>
                      <dd className="mt-0.5 font-semibold">{formatDateTime(trip.departureTime)}</dd>
                    </div>
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">الشاحنة</dt>
                      <dd className="mt-0.5 font-semibold">{trip.truck.plateNumber}</dd>
                    </div>
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">السعة</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">
                        {formatKg(trip.capacityKg)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
                      <dt className="text-xs text-muted">سعر الكيلو</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">
                        {formatNumber(trip.pricePerKg)} ل.س
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <ButtonLink to={`/driver/trips/${trip.id}`} variant="secondary" size="sm">
                    التفاصيل
                  </ButtonLink>
                  {(trip.status === 'scheduled' || trip.status === 'completed') && (
                    <ButtonLink
                      to={`/driver/trips/new?returnOfTripId=${trip.id}`}
                      variant="ghost"
                      size="sm"
                    >
                      رحلة عودة
                    </ButtonLink>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
