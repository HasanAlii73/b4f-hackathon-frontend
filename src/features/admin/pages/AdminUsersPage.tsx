import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FilterLoadingStatus } from '@/components/FilterLoadingStatus'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { listUsers, updateUserActive } from '@/services/admin/adminService'
import { getAdminErrorMessages } from '../adminErrors'
import { useAuth } from '@/features/auth/useAuth'
import type { AdminUser, UserRole } from '@/types'
import { USER_ROLES } from '@/types'
import { formatDate } from '@/lib/format'
import { ROLE_LABELS } from '@/layouts/navItems'
import { ActiveBadge, RoleBadge } from '../components/UserBadges'
import { AdminErrorState } from '../components/AdminErrorState'
import { ConfirmActionDialog } from '../components/ConfirmActionDialog'
import { DataTable, type DataTableColumn } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { Pagination } from '../components/Pagination'
import { ResultsSummary } from '../components/ResultsSummary'
import { SearchInput } from '../components/SearchInput'
import { AdminSelect } from '../components/AdminSelect'
import { useAdminData } from '../components/useAdminData'
import { useUrlState } from '../components/useUrlState'
import { parseBooleanParam, parseEnum, parseLimit, parsePage } from '../adminQuery'

const ROLE_OPTIONS = [
  { value: '', label: 'كل الأدوار' },
  ...USER_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] })),
]

const ACTIVE_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: 'true', label: 'نشط' },
  { value: 'false', label: 'معطّل' },
]

function parseRole(value: string | null): UserRole | undefined {
  return parseEnum(value, USER_ROLES)
}

function parseActive(value: string | null): boolean | undefined {
  return parseBooleanParam(value)
}

function ratingLabel(user: AdminUser) {
  if (user.ratingAvg === null) return '—'
  return `${user.ratingAvg.toFixed(1)} (${user.ratingCount})`
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const { getParam, setParams } = useUrlState()
  const [action, setAction] = useState<{ user: AdminUser; enable: boolean } | null>(null)
  const [actionError, setActionError] = useState<string[] | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const query = {
    q: getParam('q') || undefined,
    role: parseRole(getParam('role')),
    isActive: parseActive(getParam('isActive')),
    page: parsePage(getParam('page')),
    limit: parseLimit(getParam('limit')),
  }
  const queryKey = JSON.stringify(query)

  const { data, error, loading, reload } = useAdminData(() => listUsers(query), [queryKey])

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: 'name',
      header: 'المستخدم',
      render: (user) => (
        <Link
          to={`/admin/users/${user.id}`}
          className="font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        >
          {user.name}
        </Link>
      ),
    },
    { id: 'email', header: 'البريد', render: (user) => <span dir="ltr">{user.email}</span> },
    { id: 'phone', header: 'الهاتف', render: (user) => <span dir="ltr">{user.phone ?? '—'}</span> },
    { id: 'role', header: 'الدور', render: (user) => <RoleBadge role={user.role} /> },
    { id: 'active', header: 'الحالة', render: (user) => <ActiveBadge isActive={user.isActive} /> },
    { id: 'rating', header: 'التقييم', render: ratingLabel },
    { id: 'created', header: 'تاريخ الإنشاء', render: (user) => formatDate(user.createdAt) },
    {
      id: 'actions',
      header: 'الإجراء',
      render: (user) => (
        <Button
          size="sm"
          variant="secondary"
          disabled={user.id === currentUser?.id}
          title={user.id === currentUser?.id ? 'لا يمكنك تعطيل حسابك الحالي' : undefined}
          onClick={() => {
            setAction({ user, enable: !user.isActive })
            setActionError(null)
          }}
        >
          {user.isActive ? 'تعطيل' : 'تفعيل'}
        </Button>
      ),
    },
  ]

  async function confirmAction(reason: string) {
    if (!action) return
    setActionLoading(true)
    setActionError(null)
    try {
      await updateUserActive(action.user.id, { isActive: action.enable, reason })
      setAction(null)
      setNotice(action.enable ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب')
      await reload()
    } catch (err) {
      setActionError(getAdminErrorMessages(err))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">المستخدمون</h1>
        <p className="mt-2 text-sm text-muted">إدارة حسابات الشاحنين والسائقين والمديرين.</p>
      </div>

      {notice && (
        <div
          aria-live="polite"
          className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary"
        >
          {notice}
        </div>
      )}

      <Card className="space-y-4 p-4">
        <FilterBar>
          <SearchInput
            value={query.q ?? ''}
            onChange={(value) => setParams({ q: value || null, page: 1 })}
            placeholder="الاسم أو البريد أو الهاتف"
            label="بحث في المستخدمين"
            className="min-w-56 flex-1"
          />
          <AdminSelect
            label="الدور"
            value={query.role ?? ''}
            onChange={(value) => setParams({ role: value || null, page: 1 })}
            options={ROLE_OPTIONS}
            className="w-40"
          />
          <AdminSelect
            label="حالة الحساب"
            value={query.isActive === undefined ? '' : String(query.isActive)}
            onChange={(value) => setParams({ isActive: value || null, page: 1 })}
            options={ACTIVE_OPTIONS}
            className="w-36"
          />
          <FilterLoadingStatus />
        </FilterBar>

        <ResultsSummary
          total={data?.total ?? 0}
          page={query.page}
          limit={query.limit}
          loading={loading}
        />

        {error ? (
          <AdminErrorState error={error} onRetry={() => void reload()} />
        ) : loading && !data ? (
          <div className="flex justify-center py-10">
            <TruckLoader size={120} label="جارٍ تحميل المستخدمين" />
          </div>
        ) : (
          <DataTable
            rows={data?.items ?? []}
            columns={columns}
            getRowKey={(user) => user.id}
            caption="قائمة المستخدمين"
            loading={loading}
            emptyTitle="لا يوجد مستخدمون"
            emptyMessage="جرّب تعديل عوامل التصفية أو البحث."
            renderCard={(user) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/admin/users/${user.id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {user.name}
                    </Link>
                    <p dir="ltr" className="text-xs text-muted">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <RoleBadge role={user.role} />
                    <ActiveBadge isActive={user.isActive} />
                  </div>
                </div>
                <dl className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">الهاتف</dt>
                    <dd dir="ltr">{user.phone ?? '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">التقييم</dt>
                    <dd>{ratingLabel(user)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">تاريخ الإنشاء</dt>
                    <dd>{formatDate(user.createdAt)}</dd>
                  </div>
                </dl>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={user.id === currentUser?.id}
                  onClick={() => {
                    setAction({ user, enable: !user.isActive })
                    setActionError(null)
                  }}
                >
                  {user.isActive ? 'تعطيل' : 'تفعيل'}
                </Button>
              </div>
            )}
          />
        )}

        {data && (
          <Pagination
            page={query.page}
            limit={query.limit}
            total={data.total}
            loading={loading}
            onPageChange={(page) => setParams({ page })}
            onLimitChange={(limit) => setParams({ limit, page: 1 })}
          />
        )}
      </Card>

      <ConfirmActionDialog
        open={action !== null}
        title={action?.enable ? 'تفعيل الحساب' : 'تعطيل الحساب'}
        description={
          action?.enable
            ? 'سيتمكن المستخدم من تسجيل الدخول واستخدام المنصة مرة أخرى.'
            : 'سيتم منع المستخدم من تسجيل الدخول واستخدام المنصة حتى يتم تفعيل حسابه.'
        }
        confirmLabel={action?.enable ? 'تفعيل' : 'تعطيل'}
        affected={
          action && (
            <div className="space-y-1">
              <p className="font-semibold">{action.user.name}</p>
              <p dir="ltr" className="text-xs text-muted">
                {action.user.email}
              </p>
              <div className="flex gap-2 pt-1">
                <RoleBadge role={action.user.role} />
                <ActiveBadge isActive={action.user.isActive} />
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
    </div>
  )
}
