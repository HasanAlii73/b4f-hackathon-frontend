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
    <footer className="relative mt-auto overflow-hidden border-t border-border/30 bg-gradient-to-b from-surface to-surface-dark/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 end-0 size-64 rounded-full bg-primary/10 blur-3xl"
      />
      <RoadDivider />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.1fr_0.8fr_1.1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/30 bg-surface-dark/50">
              <img
                src={kaskalMarkGreen}
                alt=""
                className="size-7 drop-shadow-[0_0_12px_rgba(95,228,143,0.3)]"
              />
            </span>
            <div className="flex flex-col leading-tight">
              <p className="text-lg font-bold tracking-tight">{APP_NAME}</p>
              <p className="text-xs text-muted">{APP_TAGLINE}</p>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            منصة تربط الحمولات الزراعية بالشاحنات المسافرة أصلًا على ممر الساحل السوري.
          </p>
        </div>

        <nav aria-label="روابط التذييل">
          <p className="text-sm font-bold">روابط سريعة</p>
          <ul className="mt-3 flex flex-col gap-1">
            {links.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-muted transition-colors hover:bg-surface-dark/70 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-bold">الممر</p>
          <div className="mt-3 rounded-xl border border-border-muted/40 bg-surface-dark/30 p-3">
            <CorridorRoute />
          </div>
        </div>
      </div>

      <div className="relative border-t border-border-muted/50">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted sm:px-6">
          © {year} {APP_NAME}
        </p>
      </div>
    </footer>
  )
}
