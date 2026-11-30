import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { PriceTag } from '@/components/PriceTag'
import { RouteLine } from '@/components/RouteLine'
import { SegmentBar } from '@/components/SegmentBar'
import { TRUCK_TYPE_LABELS } from '@/features/driver/labels'
import { formatDateTime, formatKg, formatSyp, formatTime } from '@/lib/format'
import type { City, Match } from '@/types/domain'

type MatchCardProps = {
  match: Match
  cities: City[]
  /** this card's request is being sent */
  requestLoading: boolean
  /** any request is being sent: every button stays disabled */
  requestsDisabled: boolean
  onRequest: (match: Match) => void
}

export function MatchCard({
  match,
  cities,
  requestLoading,
  requestsDisabled,
  onRequest,
}: MatchCardProps) {
  const { trip, pickupStop, dropoffStop } = match
  const driver = trip.driver
  return (
    <Card className="card-hover p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary ring-1 ring-primary/25"
            >
              {driver.name.trim().charAt(0) || '؟'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold">{driver.name}</h2>
              {match.isReturnTrip && (
                <span className="rounded-full border border-border/70 bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground">
                  رحلة عودة
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-border-muted/50 bg-surface-dark/50 px-2.5 py-0.5 text-xs text-muted">
                <span aria-hidden="true" className="text-primary">
                  ★
                </span>
                {driver.ratingAvg === null
                  ? 'بدون تقييم'
                  : `تقييم ${driver.ratingAvg} (${driver.ratingCount})`}
              </span>
            </div>
          </div>

          <RouteLine
            cities={cities}
            highlightCityIds={[pickupStop.cityId, dropoffStop.cityId]}
            stopCityIds={trip.stops.map((stop) => stop.cityId)}
          />

          <ol aria-label="محطات الشاحنة" className="flex flex-col gap-1 text-sm">
            {trip.stops.map((stop) => (
              <li key={stop.id} className="flex items-baseline justify-between gap-3">
                <span className="text-foreground">{stop.cityName}</span>
                <span className="shrink-0 text-xs tabular-nums text-muted">
                  {formatTime(stop.expectedTime)}
                </span>
              </li>
            ))}
          </ol>

          <SegmentBar
            segments={trip.segments}
            capacityKg={trip.capacityKg}
            highlightFromOrder={pickupStop.order}
            highlightToOrder={dropoffStop.order - 1}
          />

          <dl className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
              <dt className="text-xs text-muted">الاستلام — {pickupStop.cityName}</dt>
              <dd className="mt-0.5 font-semibold">{formatDateTime(pickupStop.expectedTime)}</dd>
            </div>
            <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
              <dt className="text-xs text-muted">التسليم — {dropoffStop.cityName}</dt>
              <dd className="mt-0.5 font-semibold">{formatDateTime(dropoffStop.expectedTime)}</dd>
            </div>
          </dl>

          <p className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-1.5 text-sm font-semibold text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            المتبقي على مسارك: {formatKg(match.remainingCapacityKg)}
          </p>

          <p className="text-xs text-muted">
            شاحنة {TRUCK_TYPE_LABELS[trip.truck.type]} • {trip.truck.plateNumber} • سعة{' '}
            {formatKg(trip.truck.capacityKg)}
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border-muted/40 bg-surface-dark/40 p-4 lg:min-w-48 lg:items-end">
          <div className="lg:text-end">
            <PriceTag amount={match.totalPrice} />
            <p className="mt-1 text-sm text-muted">
              سعر الكيلو: <span className="tabular-nums">{formatSyp(match.pricePerKg)}</span>
            </p>
          </div>
          <Button
            onClick={() => onRequest(match)}
            loading={requestLoading}
            disabled={requestsDisabled}
            className="w-full lg:w-auto"
            aria-label={`اطلب هذه الشاحنة من ${driver.name}`}
          >
            اطلب هذه الشاحنة
          </Button>
        </div>
      </div>
    </Card>
  )
}
