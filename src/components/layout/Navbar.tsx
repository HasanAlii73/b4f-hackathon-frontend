import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { NavLink, useLocation } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/useAuth'
import { homeSectionNavItems, visibleNavItems } from '@/layouts/navItems'
import { getLoadingStatus, subscribeToLoadingStatus } from '@/lib/loadingStatus'
import { BrandLink } from './BrandLink'
import { MobileMenu } from './MobileMenu'
import { UserMenu } from './UserMenu'

export function Navbar() {
  const { user, status } = useAuth()
  const isLoading = useSyncExternalStore(subscribeToLoadingStatus, getLoadingStatus, () => false)
  const { pathname } = useLocation()
  const isHomePage = !user && pathname === '/'
  const [activeHomeSection, setActiveHomeSection] = useState<string>(homeSectionNavItems[0].to)
  const items = visibleNavItems(user)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  function closeMenu() {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  useEffect(() => {
    if (!isHomePage) return

    let frame = 0
    function updateActiveSection() {
      frame = 0
      const activationLine = window.innerHeight * 0.35
      let nextSection: string = homeSectionNavItems[0].to

      for (const item of homeSectionNavItems) {
        const section = document.getElementById(item.to.slice(1))
        if (section && section.getBoundingClientRect().top <= activationLine) {
          nextSection = item.to
        }
      }

      setActiveHomeSection((current) => (current === nextSection ? current : nextSection))
    }

    function scheduleUpdate() {
      if (frame) return
      frame = window.requestAnimationFrame(updateActiveSection)
    }

    updateActiveSection()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [isHomePage])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/35 bg-background/80 shadow-[0_1px_0_0_rgba(255,255,255,0.03)] backdrop-blur-xl">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          تخطى إلى المحتوى
        </a>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <BrandLink />

          {isHomePage ? (
            <nav aria-label="أقسام الصفحة الرئيسية" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {homeSectionNavItems.map((item) => {
                  const isActive = activeHomeSection === item.to
                  return (
                    <li key={item.to}>
                      <a
                        href={item.to}
                        aria-current={isActive ? 'location' : undefined}
                        className={cn(
                          'relative inline-flex min-h-11 items-center rounded-xl px-2.5 text-sm font-semibold transition-[background-color,color] duration-200 after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-center after:rounded-full after:bg-primary/70 after:transition-transform after:duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                          isActive
                            ? 'bg-primary/10 text-primary after:scale-x-100'
                            : 'text-muted after:scale-x-0 hover:bg-surface/70 hover:text-foreground hover:after:scale-x-100',
                        )}
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          ) : (
            <nav aria-label="التنقل الرئيسي" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        cn(
                          'relative inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-[background-color,color] duration-200 after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-primary/70 after:transition-transform after:duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                          isActive
                            ? 'bg-primary/10 text-primary after:scale-x-100'
                            : 'text-muted hover:bg-surface/70 hover:text-foreground',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="ms-auto flex items-center gap-2">
            {(status === 'loading' || isLoading) && (
              <TruckLoader size={40} label="جارٍ تحميل الصفحة" className="shrink-0 text-primary" />
            )}
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              onClick={() => setMenuOpen((current) => !current)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-foreground transition-[background-color,transform] duration-200 hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary active:scale-95 md:hidden"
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
            {status === 'loading' ? null : user ? (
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
      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        id={menuId}
        activeHomeSection={activeHomeSection}
      />
    </>
  )
}
