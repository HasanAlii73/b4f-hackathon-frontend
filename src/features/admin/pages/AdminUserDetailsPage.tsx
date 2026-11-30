import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getUser, updateUserActive } from '@/services/admin/adminService'
import { getAdminErrorMessages } from '../adminErrors'
import { useAuth } from '@/features/auth/useAuth'
import { formatDateTime } from '@/lib/format'
import { ActiveBadge, RoleBadge } from '../components/UserBadges'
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

export function AdminUserDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user: currentUser } = useAuth()
  const { data: user, error, loading, reload } = useAdminData(() => getUser(id ?? ''), [id])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogError, setDialogError] = useState<string[] | null>(null)
  const [dialogLoading, setDialogLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const enable = user ? !user.isActive : false
  const isSelf = user?.id === currentUser?.id

  async function confirmAction(reason: string) {
    if (!user) return
    setDialogLoading(true)
    setDialogError(null)
    try {
      await updateUserActive(user.id, { isActive: enable, reason })
      setDialogOpen(false)
      setNotice(enable ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب')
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
        <Link to="/admin/users" className="text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary">
          → المستخدمون
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{user?.name ?? 'تفاصيل المستخدم'}</h1>
        <p className="mt-2 text-sm text-muted">عرض وتعديل حالة حساب المستخدم.</p>
      </div>

      {notice && (
        <div aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      {error ? (
        <AdminErrorState error={error} onRetry={() => void reload()} />
      ) : loading && !user ? (
        <div className="flex justify-center py-16">
          <TruckLoader size={140} label="جارٍ تحميل المستخدم" />
        </div>
      ) : user ? (
        <Card className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <RoleBadge role={user.role} />
            <ActiveBadge isActive={user.isActive} />
            <Button
              size="sm"
              variant="secondary"
              disabled={isSelf}
              title={isSelf ? 'لا يمكنك تعطيل حسابك الحالي' : undefined}
              onClick={() => {
                setDialogOpen(true)
                setDialogError(null)
              }}
            >
              {user.isActive ? 'تعطيل الحساب' : 'تفعيل الحساب'}
            </Button>
          </div>

          <dl className="space-y-4">
            <DetailRow label="الاسم">{user.name}</DetailRow>
            <DetailRow label="البريد"><span dir="ltr">{user.email}</span></DetailRow>
            <DetailRow label="الهاتف"><span dir="ltr">{user.phone ?? '—'}</span></DetailRow>
            <DetailRow label="الدور">{user.role === 'shipper' ? 'شاحن' : user.role === 'driver' ? 'سائق' : 'مدير'}</DetailRow>
            <DetailRow label="حالة الحساب">{user.isActive ? 'نشط' : 'معطّل'}</DetailRow>
            <DetailRow label="التقييم">
              {user.ratingAvg === null ? '—' : `${user.ratingAvg.toFixed(1)} (${user.ratingCount})`}
            </DetailRow>
            <DetailRow label="تاريخ الإنشاء">{formatDateTime(user.createdAt)}</DetailRow>
            <DetailRow label="آخر تحديث">{formatDateTime(user.updatedAt)}</DetailRow>
            <DetailRow label="المعرّف"><span dir="ltr" className="text-xs text-muted">{user.id}</span></DetailRow>
          </dl>
        </Card>
      ) : null}

      <ConfirmActionDialog
        open={dialogOpen}
        title={enable ? 'تفعيل الحساب' : 'تعطيل الحساب'}
        description={
          enable
            ? 'سيتمكن المستخدم من تسجيل الدخول واستخدام المنصة مرة أخرى.'
            : 'سيتم منع المستخدم من تسجيل الدخول واستخدام المنصة حتى يتم تفعيل حسابه.'
        }
        confirmLabel={enable ? 'تفعيل' : 'تعطيل'}
        affected={
          user && (
            <div className="space-y-1">
              <p className="font-semibold">{user.name}</p>
              <p dir="ltr" className="text-xs text-muted">{user.email}</p>
              <div className="flex gap-2 pt-1">
                <RoleBadge role={user.role} />
                <ActiveBadge isActive={user.isActive} />
              </div>
            </div>
          )
        }
        error={dialogError}
        loading={dialogLoading}
        onConfirm={(reason) => void confirmAction(reason)}
        onCancel={() => {
          setDialogOpen(false)
          setDialogError(null)
        }}
      />
    </div>
  )
}
