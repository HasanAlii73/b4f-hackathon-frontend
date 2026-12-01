import { useEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/useAuth'
import {
  guestNavItems,
  homeSectionNavItems,
  ROLE_LABELS,
  visibleNavItems,
} from '@/layouts/navItems'
import { BrandLink } from './BrandLink'

type MobileMenuProps = {
  open: boolean
  onClose: () => void
  id: string
  activeHomeSection: string
}

export function MobileMenu({ open, onClose, id, activeHomeSection }: MobileMenuProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousPath = useRef(location.pathname)

  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  useEffect(() => {
    if (location.pathname !== previousPath.current) {
      previousPath.current = location.pathname
      onClose()
    }
  }, [location.pathname, onClose])

  function handleLogout() {
    logout()
    onClose()
    navigate('/login', { replace: true })
  }

  function navigateToHomeSection(event: ReactMouseEvent<HTMLAnchorElement>, to: string) {
    const section = document.getElementById(to.slice(1))
    if (!section) return

    event.preventDefault()
    onClose()
    if (window.location.hash !== to) window.history.pushState(null, '', to)

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        section.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
          block: 'start',
        })
      })
    })
  }

  if (!open) return null

  const items = visibleNavItems(user)
  const initial = user?.name.trim().charAt(0) || '؟'

  return (
    <>
      <button
        type="button"
        aria-label="إغلاق القائمة"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 z-40 cursor-default bg-black/50 backdrop-blur-sm"
      />
      <aside
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="قائمة التنقل"
        className="animate-panel-in fixed inset-y-0 start-0 z-50 flex w-80 max-w-[85vw] flex-col border-e border-border/50 bg-gradient-to-b from-surface to-surface-dark/95 shadow-[0_0_80px_-10px_rgba(0,0,0,0.9)]"
      >
        <div className="flex h-16 items-center justify-between border-b border-border-muted/50 px-4">
          <BrandLink />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-[background-color,transform] duration-200 hover:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary active:scale-95"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="روابط التنقل" className="flex-1 overflow-y-auto p-4">
          {location.pathname === '/' && !user && (
            <ul className="flex flex-col gap-1">
              {homeSectionNavItems.map((item) => {
                const isActive = activeHomeSection === item.to
                return (
                  <li key={item.to}>
                    <a
                      href={item.to}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(event) => navigateToHomeSection(event, item.to)}
                      className={cn(
                        'flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary',
                        isActive
                          ? 'bg-primary/10 text-primary shadow-[inset_3px_0_0_0_var(--color-primary)]'
                          : 'text-muted hover:bg-surface-dark hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          )}

          {items.length > 0 && (
            <ul className="flex flex-col gap-1">
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary shadow-[inset_3px_0_0_0_var(--color-primary)]'
                          : 'text-muted hover:bg-surface-dark hover:text-foreground',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 border-t border-border-muted/50 pt-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-2">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary ring-1 ring-primary/25"
                  >
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="mt-0.5 text-xs text-muted">{ROLE_LABELS[user.role]}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-11 w-full items-center rounded-xl px-3 text-start text-sm font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                  تسجيل الخروج
                </button>
              </div>
            ) : (
              <ul className="flex flex-col gap-1">
                {guestNavItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-surface-dark hover:text-foreground"
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>
      </aside>
    </>
  )
}
