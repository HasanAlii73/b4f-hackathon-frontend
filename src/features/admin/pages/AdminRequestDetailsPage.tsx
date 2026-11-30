import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg, formatSyp } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import {
  cancelRequest,
  getRequest,
  resetDeliveryAttempts,
} from '@/services/admin/adminService'
import { getAdminErrorMessages } from '../adminErrors'
import type { UserSummary } from '@/types'
import { AdminErrorState } from '../components/AdminErrorState'
import { ConfirmActionDialog } from '../components/ConfirmActionDialog'
import { useAdminData } from '../components/useAdminData'

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  )
}

function PartyCard({ title, user }: { title: string; user: UserSummary }) {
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

type PendingAction = 'cancel' | 'reset' | null

export function AdminRequestDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { data: request, error, loading, reload } = useAdminData(
    () => getRequest(id ?? ''),
    [id],
  )
  const [action, setAction] = useState<PendingAction>(null)
  const [actionError, setActionError] = useState<string[] | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const canCancel = request?.status === 'pending' || request?.status === 'accepted'
  const canReset = request?.status === 'accepted'

  async function confirmAction(reason: string) {
    if (!action || !request) return
    setActionLoading(true)
    setActionError(null)
    try {
      if (action === 'cancel') {
        await cancelRequest(request.id, { reason })
        setNotice('تم إلغاء الطلب')
      } else {
        await resetDeliveryAttempts(request.id, { reason })
        setNotice('تم تصفير محاولات التسليم')
      }
      setAction(null)
      await reload()
    } catch (err) {
      setActionError(getAdminErrorMessages(err))
    } finally {
      setActionLoading(false)
    }
  }

  const actionConfig = {
    cancel: {
      title: 'إلغاء الطلب',
      description:
        'سيتم إلغاء هذا الطلب نهائيًا، وتتحرر سعة الرحلة ويعود طلب الحمول إلى مفتوحة. لا يمكن التراجع.',
      confirmLabel: 'إلغاء الطلب',
    },
    reset: {
      title: 'تصفير محاولات التسليم',
      description:
        'سيتم مسح عدّاد الرموز الخاطئة ونافذة الـ15 دقيقة حتى يتمكن السائق من المحاولة فورًا. لا يتغير حالة الطلب.',
      confirmLabel: 'تصفير المحاولات',
    },
  } as const

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/requests"
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          → الطلبات
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {request ? `${request.productType} · ${formatKg(request.weightKg)}` : 'تفاصيل الطلب'}
        </h1>
        <p className="mt-2 text-sm text-muted">عرض الطلب وإجراءات الإدارة المتاحة.</p>
      </div>

      {notice && (
        <div aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      {error ? (
        <AdminErrorState error={error} onRetry={() => void reload()} />
      ) : loading && !request ? (
        <div className="flex justify-center py-16">
          <TruckLoader size={140} label="جارٍ تحميل الطلب" />
        </div>
      ) : request ? (
        <>
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={request.status} />
              {canCancel && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setAction('cancel')
                    setActionError(null)
                  }}
                >
                  إلغاء الطلب
                </Button>
              )}
              {canReset && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setAction('reset')
                    setActionError(null)
                  }}
                >
                  تصفير محاولات التسليم
                </Button>
              )}
            </div>

            <dl className="space-y-4">
              <DetailRow label="المنتج">{request.productType}</DetailRow>
              <DetailRow label="الوزن">{formatKg(request.weightKg)}</DetailRow>
              <DetailRow label="سعر الكيلو">{formatSyp(request.pricePerKg)}</DetailRow>
              <DetailRow label="السعر الإجمالي">{formatSyp(request.totalPrice)}</DetailRow>
              <DetailRow label="الاستلام">
                {request.pickupStop.cityName} · {formatDateTime(request.pickupStop.expectedTime)}
              </DetailRow>
              <DetailRow label="التسليم">
                {request.dropoffStop.cityName} · {formatDateTime(request.dropoffStop.expectedTime)}
              </DetailRow>
              <DetailRow label="الرحلة">
                <Link to={`/admin/trips/${request.tripId}`} className="font-semibold text-primary hover:underline">
                  عرض الرحلة
                </Link>
              </DetailRow>
              <DetailRow label="الحمولة">
                <Link to={`/admin/loads/${request.loadId}`} className="font-semibold text-primary hover:underline">
                  عرض الحمولة
                </Link>
              </DetailRow>
              <DetailRow label="قُبل في">{request.acceptedAt ? formatDateTime(request.acceptedAt) : '—'}</DetailRow>
              <DetailRow label="سُلّم في">{request.deliveredAt ? formatDateTime(request.deliveredAt) : '—'}</DetailRow>
              <DetailRow label="أُنشئ">{formatDateTime(request.createdAt)}</DetailRow>
              <DetailRow label="آخر تحديث">{formatDateTime(request.updatedAt)}</DetailRow>
              <DetailRow label="المعرّف"><span dir="ltr" className="text-xs text-muted">{request.id}</span></DetailRow>
            </dl>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <PartyCard title="الشاحن" user={request.shipper} />
            <PartyCard title="السائق" user={request.driver} />
          </div>
        </>
      ) : null}

      {action && (
        <ConfirmActionDialog
          open
          title={actionConfig[action].title}
          description={actionConfig[action].description}
          confirmLabel={actionConfig[action].confirmLabel}
          affected={
            request && (
              <div className="space-y-1">
                <p className="font-semibold">
                  {request.productType} · {formatKg(request.weightKg)}
                </p>
                <p className="text-xs text-muted">
                  {request.shipper.name} → {request.driver.name}
                </p>
                <div className="pt-1">
                  <StatusBadge status={request.status} />
                </div>
              </div>
            )
          }
          error={actionError}
          loading={actionLoading}
          onConfirm={(reason) => void confirmAction(reason)}
          onCancel={() => {
            setAction(null)
            setActionError(null)
          }}
        />
      )}
    </div>
  )
}
