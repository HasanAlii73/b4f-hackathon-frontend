import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { MatchCard } from '@/features/shipper/components/MatchCard'
import { getErrorMessage, parseApiError } from '@/lib/errors'
import { formatDateTime, formatKg } from '@/lib/format'
import { useAsyncData } from '@/lib/useAsyncData'
import * as shipperService from '@/services/shipper/shipperService'
import type { Match } from '@/types/domain'

export function MatchResultsPage() {
  const { id } = useParams()
  const loadId = id ?? ''
  const navigate = useNavigate()
  const cities = useAsyncData(() => shipperService.getCities(), [])
  const load = useAsyncData(() => shipperService.getLoad(loadId), [loadId])
  // matches fail with 409 LOAD_NOT_OPEN unless the load is open, so they are
  // only fetched once the load has loaded and its status is 'open'
  const loadOpen = load.data?.status === 'open'
  const matches = useAsyncData<Match[] | null>(
    () => (loadOpen ? shipperService.getMatches(loadId) : Promise.resolve<Match[] | null>(null)),
    [loadId, loadOpen],
  )
  const [sendingTripId, setSendingTripId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleRequest(match: Match) {
    if (sendingTripId !== null) return
    setSendingTripId(match.trip.id)
    setActionError(null)
    try {
      const request = await shipperService.createRequest({ loadId, tripId: match.trip.id })
      navigate(`/shipper/requests/${request.id}`, { replace: true })
    } catch (error) {
      setActionError(getErrorMessage(error))
      const { code } = parseApiError(error)
      if (code === 'CAPACITY_EXCEEDED' || code === 'TRIP_NOT_MATCHING') {
        await matches.reload().catch(() => null)
      } else if (code === 'LOAD_HAS_ACTIVE_REQUEST' || code === 'LOAD_NOT_OPEN') {
        await load.reload().catch(() => null)
      }
    } finally {
      setSendingTripId(null)
    }
  }

  if (!id) return <Alert>معرّف الحمولة غير موجود</Alert>

  if (cities.error) {
    return <ErrorState message={cities.error} onRetry={() => void cities.reload()} />
  }

  if (load.loading || matches.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الشاحنات المناسبة" />
      </Card>
    )
  }

  if (load.error) {
    return <ErrorState message={load.error} onRetry={() => void load.reload()} />
  }

  if (matches.error) {
    return <ErrorState message={matches.error} onRetry={() => void matches.reload()} />
  }

  const loadData = load.data
  if (!loadData) return <Alert>الحمولة غير موجودة</Alert>

  const matchList = matches.data ?? []
  const loadClosed = loadData.status !== 'open'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="لوحة الشاحن"
        title="الشاحنات المناسبة"
        description="قارن الشاحنات المسافرة على مسارك واختر الأنسب لحمولتك."
        actions={
          <ButtonLink to="/shipper/loads" variant="secondary" size="sm">
            رجوع إلى حمولاتي
          </ButtonLink>
        }
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">ملخص الحمولة</h2>
          <StatusBadge status={loadData.status} />
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">المنتج</dt>
            <dd className="mt-0.5 font-semibold">{loadData.productType}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">الوزن</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{formatKg(loadData.weightKg)}</dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">المسار</dt>
            <dd className="mt-0.5 font-semibold">
              {loadData.pickupCityName}{' '}
              <span className="text-muted" aria-hidden="true">
                ←
              </span>{' '}
              {loadData.dropoffCityName}
            </dd>
          </div>
          <div className="rounded-lg border border-border-muted/40 bg-surface-dark/30 p-2.5">
            <dt className="text-xs text-muted">وقت الجاهزية</dt>
            <dd className="mt-0.5 font-semibold">{formatDateTime(loadData.readyTime)}</dd>
          </div>
        </dl>
      </Card>

      {loadClosed ? (
        <Alert>
          <p>هذه الحمولة لم تعد متاحة للمطابقة</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ButtonLink to="/shipper/loads" variant="secondary" size="sm">
              عرض حمولاتي
            </ButtonLink>
            {loadData.activeRequestId && (
              <ButtonLink to={`/shipper/requests/${loadData.activeRequestId}`} size="sm">
                عرض الطلب
              </ButtonLink>
            )}
          </div>
        </Alert>
      ) : (
        <div className="space-y-4">
          {actionError && (
            <div className="space-y-3">
              <Alert>{actionError}</Alert>
              {loadData.activeRequestId && (
                <ButtonLink to={`/shipper/requests/${loadData.activeRequestId}`} size="sm">
                  عرض الطلب النشط
                </ButtonLink>
              )}
            </div>
          )}
          {matchList.length === 0 ? (
            <EmptyState
              title="لا توجد شاحنات مناسبة"
              description="لا توجد شاحنات مناسبة حاليًا لهذا المسار والموعد، جرّب لاحقًا"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink to="/shipper/loads" variant="secondary">
                    عرض حمولاتي
                  </ButtonLink>
                  <ButtonLink to="/shipper/loads/new">إضافة حمولة جديدة</ButtonLink>
                </div>
              }
            />
          ) : (
            <ul aria-label="قائمة الشاحنات المناسبة" className="space-y-4">
              {matchList.map((match) => (
                <li key={match.trip.id}>
                  <MatchCard
                    match={match}
                    cities={cities.data ?? []}
                    requestLoading={sendingTripId === match.trip.id}
                    requestsDisabled={sendingTripId !== null}
                    onRequest={(m) => void handleRequest(m)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
