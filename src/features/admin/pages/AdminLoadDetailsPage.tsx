import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { StatusBadge } from '@/components/StatusBadge'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { formatDateTime, formatKg } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import { cancelLoad, getLoad } from '@/services/admin/adminService'
import { getAdminErrorMessages } from '../adminErrors'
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

export function AdminLoadDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { data: load, error, loading, reload } = useAdminData(() => getLoad(id ?? ''), [id])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogError, setDialogError] = useState<string[] | null>(null)
  const [dialogLoading, setDialogLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const canCancel = load?.status === 'open' && !load.activeRequestId

  async function confirmCancel(reason: string) {
    if (!load) return
    setDialogLoading(true)
    setDialogError(null)
    try {
      await cancelLoad(load.id, { reason })
      setDialogOpen(false)
      setNotice('تم إلغاء الحمولة')
      await reload()
    } catch (err) {
      setDialogError(getAdminErrorMessages(err))
    } finally {
      setDialogLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/loads"
          className="text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          → الحمولات
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{load?.productType ?? 'تفاصيل الحمولة'}</h1>
        <p className="mt-2 text-sm text-muted">عرض حالة الحمولة وإلغاؤها عند الإمكان.</p>
      </div>

      {notice && (
        <div aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      {error ? (
        <AdminErrorState error={error} onRetry={() => void reload()} />
      ) : loading && !load ? (
        <div className="flex justify-center py-16">
          <TruckLoader size={140} label="جارٍ تحميل الحمولة" />
        </div>
      ) : load ? (
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={load.status} />
            {canCancel && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDialogOpen(true)
                  setDialogError(null)
                }}
              >
                إلغاء الحمولة
              </Button>
            )}
          </div>

          <dl className="space-y-4">
            <DetailRow label="المنتج">{load.productType}</DetailRow>
            <DetailRow label="الوزن">{formatKg(load.weightKg)}</DetailRow>
            <DetailRow label="الاستلام">{load.pickupCityName}</DetailRow>
            <DetailRow label="التسليم">{load.dropoffCityName}</DetailRow>
            <DetailRow label="جاهزة منذ">{formatDateTime(load.readyTime)}</DetailRow>
            <DetailRow label="ملاحظات">{load.notes ?? '—'}</DetailRow>
            <DetailRow label="الطلب النشط">
              {load.activeRequestId ? (
                <Link
                  to={`/admin/requests/${load.activeRequestId}`}
                  className="font-semibold text-primary hover:underline"
                >
                  عرض الطلب
                </Link>
              ) : (
                'لا يوجد'
              )}
            </DetailRow>
            <DetailRow label="أُنشئت">{formatDateTime(load.createdAt)}</DetailRow>
            <DetailRow label="آخر تحديث">{formatDateTime(load.updatedAt)}</DetailRow>
            <DetailRow label="المعرّف"><span dir="ltr" className="text-xs text-muted">{load.id}</span></DetailRow>
          </dl>

          <div className="rounded-xl border border-border-muted bg-surface-dark p-4">
            <p className="text-xs font-bold text-muted">المالك</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p className="font-semibold">{load.owner.name}</p>
              <span dir="ltr" className="text-sm text-muted">
                {load.owner.phone ?? '—'}
              </span>
              {load.owner.phone && (
                <a
                  href={buildWhatsAppLink(load.owner.phone)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  واتساب
                </a>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">
              التقييم: {load.owner.ratingAvg === null ? '—' : `${load.owner.ratingAvg.toFixed(1)} (${load.owner.ratingCount})`}
            </p>
          </div>
        </Card>
      ) : null}

      <ConfirmActionDialog
        open={dialogOpen}
        title="إلغاء الحمولة"
        description="سيتم إلغاء هذه الحمولة نهائيًا ولن تتمكن من المطابقة بعد ذلك. لا يمكن إلغاء حمولة عليها طلب نشط."
        confirmLabel="إلغاء الحمولة"
        affected={
          load && (
            <div className="space-y-1">
              <p className="font-semibold">{load.productType}</p>
              <div className="flex gap-2 pt-1">
                <StatusBadge status={load.status} />
              </div>
            </div>
          )
        }
        error={dialogError}
        loading={dialogLoading}
        onConfirm={(reason) => void confirmCancel(reason)}
        onCancel={() => {
          setDialogOpen(false)
          setDialogError(null)
        }}
      />
    </div>
  )
}
