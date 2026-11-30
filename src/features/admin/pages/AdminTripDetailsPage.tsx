import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg, formatNumber, formatSyp } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { getAdminErrorCode, getAdminErrorMessages } from '../adminErrors'
import { getTrip, updateTripStatus } from '@/services/admin/adminService'
import type { Trip } from '@/types'
import { AdminErrorState } from '../components/AdminErrorState'
import { ConfirmActionDialog } from '../components/ConfirmActionDialog'
import { useAdminData } from '../components/useAdminData'
import { REQUEST_STATUS_LABELS } from '../adminLabels'

type PendingAction = { kind: 'complete' | 'cancel' } | null

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  )
}

function PartyCard({ title, user }: { title: string; user: Trip['driver'] }) {
  return (
    <div className="rounded-xl border border-border-muted bg-surface-dark p-4">
      <p className="text-xs font-bold text-muted">{title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <p className="font-semibold">{user.name}</p>
        <span dir="ltr" className="text-sm text-muted">
          {user.phone ?? '—'}
        </span>
        {user.phone && (
          <a
            href={buildWhatsAppLink(user.phone)}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-primary hover:underline"
          >
            واتساب
          </a>
        )}
      </div>
      <p className="mt-1 text-xs text-muted">
        التقييم: {user.ratingAvg === null ? '—' : `${user.ratingAvg.toFixed(1)} (${user.ratingCount})`}
      </p>
    </div>
  )
}

export function AdminTripDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { data: trip, error, loading, reload } = useAdminData(
    () => getTrip(id ?? ''),
    [id],
  )

  const [action, setAction] = useState<PendingAction>(null)
  const [actionError, setActionError] = useState<string[] | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [forcePrompt, setForcePrompt] = useState<{ reason: string } | null>(null)
  const [forceLoading, setForceLoading] = useState(false)
  const [forceError, setForceError] = useState<string[] | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const canChangeStatus = trip?.status === 'scheduled' || trip?.status === 'in_progress'

  async function confirmAction(reason: string) {
    if (!action || !trip) return
    setActionLoading(true)
    setActionError(null)
    try {
      await updateTripStatus(trip.id, {
        status: action.kind === 'complete' ? 'completed' : 'cancelled',
        reason,
      })
      setAction(null)
      setNotice(action.kind === 'complete' ? 'تم إكمال الرحلة' : 'تم إلغاء الرحلة')
      await reload()
    } catch (err) {
      if (
        action.kind === 'complete' &&
        getAdminErrorCode(err) === 'TRIP_HAS_UNDELIVERED_REQUESTS'
      ) {
        setAction(null)
        setForcePrompt({ reason })
        setForceError(null)
      } else {
        setActionError(getAdminErrorMessages(err))
      }
    } finally {
      setActionLoading(false)
    }
  }

  async function confirmForce() {
    if (!forcePrompt || !trip) return
    setForceLoading(true)
    setForceError(null)
    try {
      await updateTripStatus(trip.id, {
        status: 'completed',
        reason: forcePrompt.reason,
        forceCancelUndelivered: true,
      })
      setForcePrompt(null)
      setNotice('تم إكمال الرحلة وإلغاء الطلبات المقبولة غير المسلّمة')
      await reload()
    } catch (err) {
      setForceError(getAdminErrorMessages(err))
    } finally {
      setForceLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/trips"
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          → الرحلات
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {trip ? `${trip.stops[0]?.cityName ?? ''} ← ${trip.stops[trip.stops.length - 1]?.cityName ?? ''}` : 'تفاصيل الرحلة'}
        </h1>
        <p className="mt-2 text-sm text-muted">عرض حالة الرحلة وطلباتها وإجراءات الإدارة.</p>
      </div>

      {notice && (
        <div aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      {error ? (
        <AdminErrorState error={error} onRetry={() => void reload()} />
      ) : loading && !trip ? (
        <div className="flex justify-center py-16">
          <TruckLoader size={140} label="جارٍ تحميل الرحلة" />
        </div>
      ) : trip ? (
        <>
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={trip.status} />
              {canChangeStatus && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setAction({ kind: 'complete' })
                      setActionError(null)
                    }}
                  >
                    إكمال الرحلة
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setAction({ kind: 'cancel' })
                      setActionError(null)
                    }}
                  >
                    إلغاء الرحلة
                  </Button>
                </div>
              )}
            </div>

            <dl className="space-y-4">
              <DetailRow label="المعرّف"><span dir="ltr" className="text-xs text-muted">{trip.id}</span></DetailRow>
              <DetailRow label="المغادرة">{formatDateTime(trip.departureTime)}</DetailRow>
              <DetailRow label="السعة">{formatKg(trip.capacityKg)}</DetailRow>
              <DetailRow label="سعر الكيلو">{formatSyp(trip.pricePerKg)}</DetailRow>
              <DetailRow label="رحلة عودة">
                {trip.returnOfTripId ? (
                  <Link to={`/admin/trips/${trip.returnOfTripId}`} className="font-semibold text-primary hover:underline">
                    عرض الرحلة الأصلية
                  </Link>
                ) : (
                  'لا'
                )}
              </DetailRow>
              <DetailRow label="أُنشئت">{formatDateTime(trip.createdAt)}</DetailRow>
              <DetailRow label="آخر تحديث">{formatDateTime(trip.updatedAt)}</DetailRow>
            </dl>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <PartyCard title="السائق" user={trip.driver} />
            <Card className="p-4">
              <p className="text-xs font-bold text-muted">الشاحنة</p>
              <p className="mt-2 font-semibold">
                {trip.truck.type === 'covered' ? 'مغطاة' : trip.truck.type === 'refrigerated' ? 'مبردة' : 'مكشوفة'}
              </p>
              <p className="mt-1 text-sm text-muted">
                السعة {formatKg(trip.truck.capacityKg)} · اللوحة <span dir="ltr">{trip.truck.plateNumber}</span>
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="text-lg font-bold">المحطات</h2>
            <ol className="mt-4 space-y-2">
              {trip.stops.map((stop) => (
                <li key={stop.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-dark px-3 py-2 text-sm">
                  <span className="font-semibold">
                    {stop.order}. {stop.cityName}
                  </span>
                  <span className="text-muted">{formatDateTime(stop.expectedTime)}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-bold">القطاعات</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="px-3 py-2 text-start font-bold">من</th>
                    <th className="px-3 py-2 text-start font-bold">إلى</th>
                    <th className="px-3 py-2 text-start font-bold">المستخدم</th>
                    <th className="px-3 py-2 text-start font-bold">المتبقي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-muted">
                  {trip.segments.map((segment) => (
                    <tr key={`${segment.fromOrder}-${segment.toOrder}`}>
                      <td className="px-3 py-2">{segment.fromCityName}</td>
                      <td className="px-3 py-2">{segment.toCityName}</td>
                      <td className="px-3 py-2">{formatKg(segment.usedKg)}</td>
                      <td className="px-3 py-2">{formatKg(segment.remainingKg)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-bold">الطلبات ({formatNumber(trip.requests.length)})</h2>
            {trip.requests.length === 0 ? (
              <p className="mt-3 text-sm text-muted">لا توجد طلبات على هذه الرحلة.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border-muted">
                {trip.requests.map((request) => (
                  <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="space-y-1">
                      <Link
                        to={`/admin/requests/${request.id}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        {request.productType} · {formatKg(request.weightKg)}
                      </Link>
                      <p className="text-xs text-muted">
                        {request.shipper.name} → {request.driver.name} · {formatSyp(request.totalPrice)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-muted">
                      {REQUEST_STATUS_LABELS[request.status]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      ) : null}

      <ConfirmActionDialog
        open={action !== null}
        title={action?.kind === 'complete' ? 'إكمال الرحلة' : 'إلغاء الرحلة'}
        description={
          action?.kind === 'complete'
            ? 'سيتم إكمال الرحلة. الطلبات قيد الانتظار ستُرفض ويُعاد فتح حمولتها.'
            : 'سيتم إلغاء الرحلة. الطلبات قيد الانتظار ستُرفض والمقبولة ستُلغى وتُعاد فتح حمولتها.'
        }
        confirmLabel={action?.kind === 'complete' ? 'إكمال' : 'إلغاء'}
        affected={trip && (
          <div className="space-y-1">
            <p className="font-semibold">
              {trip.stops[0]?.cityName} ← {trip.stops[trip.stops.length - 1]?.cityName}
            </p>
            <div className="flex gap-2 pt-1">
              <StatusBadge status={trip.status} />
            </div>
          </div>
        )}
        error={actionError}
        loading={actionLoading}
        onConfirm={(reason) => void confirmAction(reason)}
        onCancel={() => {
          setAction(null)
          setActionError(null)
        }}
      />

      <ConfirmDialog
        open={forcePrompt !== null}
        title="طلبات مقبولة غير مسلّمة"
        description="لا يمكن إكمال الرحلة لأن عليها طلبات مقبولة لم تُسلَّم بعد. إذا أكملت الآن فستُلغى هذه الطلبات وتعود حمولتها إلى الحالة مفتوحة. هل تريد المتابعة؟"
        confirmLabel="إكمال وإلغاء الطلبات"
        error={forceError ? forceError.join('، ') : null}
        loading={forceLoading}
        onConfirm={() => void confirmForce()}
        onCancel={() => {
          setForcePrompt(null)
          setForceError(null)
        }}
      />
    </div>
  )
}
