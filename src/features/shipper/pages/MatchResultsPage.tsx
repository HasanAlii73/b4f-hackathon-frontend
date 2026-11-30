import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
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

  if (load.loading || matches.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل الشاحنات المناسبة" />
      </Card>
    )
  }

  if (load.error) {
    return (
      <div className="space-y-3">
        <Alert>{load.error}</Alert>
        <Button variant="secondary" onClick={() => void load.reload()}>
          إعادة المحاولة
        </Button>
      </div>
    )
  }

  if (matches.error) {
    return (
      <div className="space-y-3">
        <Alert>{matches.error}</Alert>
        <Button variant="secondary" onClick={() => void matches.reload()}>
          إعادة المحاولة
        </Button>
      </div>
    )
  }

  const loadData = load.data
  if (!loadData) return <Alert>الحمولة غير موجودة</Alert>

  const matchList = matches.data ?? []
  const loadClosed = loadData.status !== 'open'

  return (
    <div className="space-y-5">
      <div>
        <ButtonLink to="/shipper/loads" variant="secondary" size="sm" className="mb-4">
          رجوع إلى حمولاتي
        </ButtonLink>
        <Card>
          <h1 className="text-2xl font-bold">الشاحنات المناسبة</h1>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted">المنتج</dt>
              <dd className="font-semibold">{loadData.productType}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">الوزن</dt>
              <dd className="font-semibold">{formatKg(loadData.weightKg)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">المسار</dt>
              <dd className="font-semibold">
                {loadData.pickupCityName}{' '}
                <span className="text-muted" aria-hidden="true">
                  ←
                </span>{' '}
                {loadData.dropoffCityName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">وقت الجاهزية</dt>
              <dd className="font-semibold">{formatDateTime(loadData.readyTime)}</dd>
            </div>
          </dl>
        </Card>
      </div>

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
