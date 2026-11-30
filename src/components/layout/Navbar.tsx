import { useId, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/useAuth'
import { visibleNavItems } from '@/layouts/navItems'
import { BrandLink } from './BrandLink'
import { MobileMenu } from './MobileMenu'
import { UserMenu } from './UserMenu'

export function Navbar() {
  const { user, status } = useAuth()
  const items = visibleNavItems(user)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  function closeMenu() {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <>
<<<<<<< HEAD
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
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              onClick={() => setMenuOpen((current) => !current)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary md:hidden"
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
            {status === 'loading' ? (
              <div className="h-10 w-28 animate-pulse rounded-lg bg-surface" aria-hidden="true" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <ButtonLink to="/login" variant="secondary" size="sm">
                  تسجيل الدخول
                </ButtonLink>
                <ButtonLink to="/register" size="sm">
                  إنشاء حساب
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} id={menuId} />
=======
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
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMenuOpen((current) => !current)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
            </svg>
          </button>
          {status === 'loading' ? (
            <div className="h-10 w-28 animate-pulse rounded-lg bg-surface" aria-hidden="true" />
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink to="/login" variant="secondary" size="sm">
                تسجيل الدخول
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                إنشاء حساب
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
    </header>
    <MobileMenu open={menuOpen} onClose={closeMenu} id={menuId} />
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
    </>
  )
}
