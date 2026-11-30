import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { CorridorRoute } from '@/components/decor/CorridorRoute'
import { RoadDivider } from '@/components/decor/RoadDivider'
import { RoadPattern } from '@/components/decor/RoadPattern'
import { PageLoader } from '@/components/PageLoader'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { useRevealOnScroll } from '@/lib/useRevealOnScroll'
import { useAuth } from '@/features/auth/useAuth'
import { RoleCard } from './components/RoleCard'
import { CrateIcon, TruckIcon } from './components/roleIcons'
import { HowItWorks } from './components/HowItWorks'
import { VideoBackground } from './components/VideoBackground'
import { GlassPanel } from './components/GlassPanel'
import type { RegisterRole } from '@/types/domain'

const ROLE_CARDS: {
  role: RegisterRole
  title: string
  description: string
  icon: ReactNode
  segments: boolean[]
}[] = [
  {
    role: 'shipper',
    title: 'التسجيل كشاحن',
    description: 'لديك محاصيل أو بضاعة تريد نقلها',
    icon: <CrateIcon />,
    segments: [true, false, true, false, true, false],
  },
  {
    role: 'driver',
    title: 'التسجيل كسائق',
    description: 'لديك شاحنة تسافر على ممر اللاذقية – دمشق',
    icon: <TruckIcon />,
    segments: [false, true, false, true, false, true],
  },
]

export function HomePage() {
  const { user, status } = useAuth()
  const roleCardsReveal = useRevealOnScroll<HTMLElement>()

  if (status === 'loading') return <PageLoader />
  if (user) {
    const target =
      user.role === 'driver'
        ? '/driver/trips'
        : user.role === 'shipper'
          ? '/shipper/loads'
          : '/stats'
    return <Navigate to={target} replace />
  }

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <VideoBackground />
      <RoadPattern />
      <RoadDivider className="absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 end-0 size-72 rounded-full bg-secondary/40 blur-3xl"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-14 px-4 pb-24 pt-10 sm:px-6 lg:pt-16">
        <section className="animate-enter flex w-full flex-col items-center text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
            <span
              aria-hidden="true"
              className="animate-soft-pulse size-1.5 rounded-full bg-primary"
            />
            ممر اللاذقية – دمشق
          </p>
          <GlassPanel className="mt-6 w-full max-w-3xl px-6 py-9 sm:px-10 sm:py-11">
            <h1 className="text-gradient text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {APP_NAME}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              نوصل حمولتك إلى شاحنة مسافرة أصلًا على الممر
            </p>
            <p className="mt-2 text-sm font-semibold text-primary/90">{APP_TAGLINE}</p>
            <div className="mt-7 flex justify-center border-t border-border-muted/40 pt-5">
              <CorridorRoute className="justify-center" />
            </div>
          </GlassPanel>
        </section>

        <section
          ref={roleCardsReveal}
          data-reveal
          aria-label="اختر نوع الحساب"
          className="w-full max-w-3xl"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {ROLE_CARDS.map((card, index) => (
              <div
                key={card.role}
                className="animate-enter"
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                <RoleCard
                  icon={card.icon}
                  title={card.title}
                  description={card.description}
                  to="/register"
                  state={{ role: card.role }}
                  segments={card.segments}
                />
              </div>
            ))}
          </div>
        </section>

        <RoadDivider className="w-full max-w-3xl" />
        <HowItWorks />
      </div>
    </main>
  )
}
