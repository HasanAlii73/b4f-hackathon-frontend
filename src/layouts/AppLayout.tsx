import { NavLink, Outlet } from 'react-router'
import { Button } from '@/components/Button'
import { APP_NAME } from '@/lib/constants'
import { navItems } from '@/layouts/navItems'

export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border-muted px-6">
        <span className="text-lg font-bold">{APP_NAME}</span>
        {/* TODO: logout */}
        <Button variant="ghost" size="sm">
          تسجيل الخروج
        </Button>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="border-b border-border-muted md:w-56 md:shrink-0 md:border-e md:border-b-0">
          <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-x-visible md:p-4">
            {navItems.map((item) => (
              <li key={item.to} className="shrink-0">
                <NavLink
                  to={item.to}
                  end
                  className="block whitespace-nowrap rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface hover:text-foreground aria-[current=page]:bg-surface aria-[current=page]:text-primary"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
