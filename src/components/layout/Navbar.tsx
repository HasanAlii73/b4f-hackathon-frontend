import { NavLink } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/useAuth'
import { visibleNavItems } from '@/layouts/navItems'
import { BrandLink } from './BrandLink'
import { UserMenu } from './UserMenu'

export function Navbar() {
  const { user, status } = useAuth()
  const items = visibleNavItems(user)

  return (
    <header className="sticky top-0 z-40 border-b border-border-muted bg-background/90 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        تخطى إلى المحتوى
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <BrandLink />

        <nav aria-label="التنقل الرئيسي" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  className={({ isActive }) =>
                    cn(
                      'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                      isActive
                        ? 'bg-surface text-primary'
                        : 'text-muted hover:bg-surface hover:text-foreground',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          {status === 'loading' ? (
            <div className="h-10 w-28 animate-pulse rounded-lg bg-surface" aria-hidden="true" />
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <ButtonLink to="/login" variant="secondary" size="sm">
                تسجيل الدخول
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                إنشاء حساب
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
