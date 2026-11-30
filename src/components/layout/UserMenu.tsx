import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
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
<<<<<<< HEAD
      if (containerRef.current && !containerRef.current.contains(event.target as Node))
        setOpen(false)
=======
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false)
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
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

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors hover:bg-surface focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
          {ROLE_LABELS[user.role]}
        </span>
<<<<<<< HEAD
        <svg
          viewBox="0 0 20 20"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
=======
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute end-0 top-full z-50 mt-2 w-56 rounded-xl border border-border-muted bg-surface p-2 shadow-lg"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="mt-0.5 text-xs text-muted">{ROLE_LABELS[user.role]}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="mt-1 flex min-h-11 w-full items-center rounded-lg px-3 text-start text-sm font-semibold text-danger transition-colors hover:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  )
}
