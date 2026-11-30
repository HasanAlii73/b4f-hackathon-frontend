import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { BrandLink } from '@/components/layout/BrandLink'
import { UserMenu } from '@/components/layout/UserMenu'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/useAuth'

const ADMIN_SECTIONS = [
  { label: 'المستخدمون', to: '/admin/users', ready: true },
  { label: 'الرحلات', to: '/admin/trips', ready: false },
  { label: 'الحمولات', to: '/admin/loads', ready: false },
  { label: 'الطلبات', to: '/admin/requests', ready: false },
  { label: 'التقييمات', to: '/admin/ratings', ready: false },
  { label: 'سجل التدقيق', to: '/admin/audit-log', ready: false },
] as const
const UPCOMING_SECTIONS = [
  'المستخدمون',
  'الرحلات',
  'الحمولات',
  'الطلبات',
  'التقييمات',
  'سجل التدقيق',
]

function AdminNavigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="تنقل الإدارة" className="space-y-5">
      <div>
        <p className="px-3 text-xs font-bold text-muted">القائمة الرئيسية</p>
        <ul className="mt-2 space-y-1">
          <li>
            <NavLink
              to="/admin"
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                  isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-surface-dark',
                )
              }
            >
              نظرة عامة
            </NavLink>
          </li>
        </ul>
      </div>

      <div>
        <p className="px-3 text-xs font-bold text-muted">إدارة المنصة</p>
        <ul className="mt-2 space-y-1">
          {ADMIN_SECTIONS.map((section) =>
            section.ready ? (
              <li key={section.to}>
                <NavLink
                  to={section.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                      isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-surface-dark',
                    )
                  }
                >
                  {section.label}
                </NavLink>
              </li>
            ) : (
              <li
                key={section.to}
                aria-disabled="true"
                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm text-muted"
              >
                <span>{section.label}</span>
                <span className="shrink-0 text-[10px]">قريبًا</span>
              </li>
            ),
          )}
        </ul>
      </div>
    </nav>
  )
}

export function AdminLayout() {
  const { user } = useAuth()
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)

  function closeMobileNavigation() {
    setMobileNavigationOpen(false)
  }

  return (
    <div dir="rtl" lang="ar" className="min-h-svh bg-background text-foreground">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        تخطى إلى المحتوى
      </a>

      <header className="sticky top-0 z-40 border-b border-border-muted bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            aria-expanded={mobileNavigationOpen}
            aria-controls="admin-mobile-navigation"
            aria-label={mobileNavigationOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMobileNavigationOpen((open) => !open)}
            className="inline-flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
            </svg>
          </button>

          <BrandLink />
          <div className="hidden border-s border-border-muted ps-4 sm:block">
            <p className="font-bold leading-tight">لوحة الإدارة</p>
            <p lang="en" dir="ltr" className="text-xs text-muted">
              Admin console
            </p>
          </div>

          <div className="ms-auto flex items-center gap-2">{user && <UserMenu user={user} />}</div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px] gap-6 p-4 sm:p-6">
        <aside className="sticky top-24 hidden h-fit w-64 shrink-0 rounded-2xl border border-border-muted bg-surface p-4 md:block">
          <AdminNavigation />
        </aside>

        <main id="admin-main" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

      {mobileNavigationOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-50 md:hidden">
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={closeMobileNavigation}
            className="absolute inset-0 bg-black/60"
          />
          <aside
            id="admin-mobile-navigation"
            className="absolute inset-y-0 end-0 w-72 overflow-y-auto border-s border-border bg-surface p-4 shadow-xl"
          >
            <AdminNavigation onNavigate={closeMobileNavigation} />
          </aside>
        </div>
      )}
    </div>
  )
}
