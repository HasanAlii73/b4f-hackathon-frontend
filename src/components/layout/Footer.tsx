import { NavLink } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { RoadDivider } from '@/components/decor/RoadDivider'
import { CorridorRoute } from '@/components/decor/CorridorRoute'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { guestNavItems, visibleNavItems } from '@/layouts/navItems'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'

export function Footer() {
  const { user } = useAuth()
  const links = user ? visibleNavItems(user) : guestNavItems
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto bg-surface">
      <RoadDivider />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <img src={kaskalMarkGreen} alt="" className="size-8 shrink-0" />
            <div className="flex flex-col leading-tight">
              <p className="text-lg font-bold">{APP_NAME}</p>
              <p className="text-xs text-muted">{APP_TAGLINE}</p>
            </div>
          </div>
        </div>

        <nav aria-label="روابط التذييل">
          <p className="text-sm font-bold">روابط سريعة</p>
          <ul className="mt-3 flex flex-col gap-1">
            {links.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-muted transition-colors hover:bg-surface-dark hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-bold">الممر</p>
          <CorridorRoute className="mt-3" />
        </div>
      </div>

      <div className="border-t border-border-muted">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted sm:px-6">
          © {year} {APP_NAME}
        </p>
      </div>
    </footer>
  )
}
