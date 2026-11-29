import { NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/Button'
import { APP_NAME } from '@/lib/constants'
import { navItems } from '@/layouts/navItems'
import { useAuth } from '@/features/auth/useAuth'

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const visibleItems = navItems.filter(
    (item) => !item.roles || (user !== null && item.roles.includes(user.role)),
  )

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between bg-nav px-4 text-nav-foreground md:px-6">
        <span className="text-lg font-extrabold">{APP_NAME}</span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-nav-muted">{user?.name}</span>
          <Button variant="inverse" size="sm" onClick={handleLogout}>
            تسجيل الخروج
          </Button>
        </div>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="border-b border-border bg-surface md:w-56 md:shrink-0 md:border-e md:border-b-0">
          <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-x-visible md:p-4">
            {visibleItems.map((item) => (
              <li key={item.to} className="shrink-0">
                <NavLink
                  to={item.to}
                  end
                  className="block whitespace-nowrap rounded-lg border-s-4 border-transparent px-3 py-2 text-muted transition-colors duration-150 motion-reduce:transition-none hover:bg-surface-muted hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:bg-surface-muted aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 bg-background p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
