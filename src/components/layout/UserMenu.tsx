import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/lib/cn'
import { ROLE_LABELS } from '@/layouts/navItems'
import { useAuth } from '@/features/auth/useAuth'
import type { User } from '@/types/auth'

export function UserMenu({ user }: { user: User }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  function close(restoreFocus = false) {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node))
        setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function handleLogout() {
    logout()
    close()
    navigate('/login', { replace: true })
  }

  const initial = user.name.trim().charAt(0) || '؟'

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 items-center gap-2 rounded-xl border border-transparent px-2.5 text-sm font-semibold transition-[background-color,border-color] duration-200 hover:border-border/40 hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary ring-1 ring-primary/25"
        >
          {initial}
        </span>
        <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
        <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary sm:inline">
          {ROLE_LABELS[user.role]}
        </span>
        <svg
          viewBox="0 0 20 20"
          className={cn(
            'size-4 text-muted transition-transform duration-200',
            open && 'rotate-180',
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="animate-menu-in absolute end-0 top-full z-50 mt-2 w-60 origin-top rounded-2xl border border-border/60 bg-gradient-to-b from-surface to-surface-dark/95 p-2 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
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
          <div className="my-1 h-px bg-border-muted/50" />
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-start text-sm font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                d="M12 4H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6M9 10h8m-2.5-2.5L17 10l-2.5 2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  )
}
