import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { CorridorRoute } from '@/components/decor/CorridorRoute'
import { RoadDivider } from '@/components/decor/RoadDivider'
import { RoadPattern } from '@/components/decor/RoadPattern'
import { PageLoader } from '@/components/PageLoader'
import { ButtonLink } from '@/components/ButtonLink'
import { useRevealOnScroll } from '@/lib/useRevealOnScroll'
import { useAuth } from '@/features/auth/useAuth'
import { RoleCard } from './components/RoleCard'
import { CrateIcon, TruckIcon } from './components/roleIcons'
import { HowItWorks } from './components/HowItWorks'
import { HomePromoCards } from './components/HomePromoCards'
import { HeroVideo } from './components/HeroVideo'
import { useDampedWheelScroll } from './useDampedWheelScroll'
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
  const mainRef = useDampedWheelScroll(status !== 'loading' && !user)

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
    <main ref={mainRef} className="relative flex min-h-svh flex-col overflow-hidden">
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
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center gap-16 px-4 pb-20 pt-10 sm:gap-20 sm:px-6 sm:pb-24 lg:gap-24 lg:pt-16">
        <section className="animate-enter grid w-full items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
              <span
                aria-hidden="true"
                className="animate-soft-pulse size-1.5 rounded-full bg-primary"
              />
              ممر اللاذقية – دمشق
            </p>
            <h1 className="mt-5 max-w-xl text-3xl font-extrabold leading-[1.45] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              نوصل حمولتك إلى شاحنة مسافرة أصلًا على الممر
            </h1>
            <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <ButtonLink
                to="/register"
                state={{ role: 'shipper' satisfies RegisterRole }}
                size="lg"
              >
                ابدأ كشاحن
              </ButtonLink>
              <ButtonLink
                to="/register"
                state={{ role: 'driver' satisfies RegisterRole }}
                variant="secondary"
                size="lg"
              >
                ابدأ كسائق
              </ButtonLink>
            </div>
            <div className="mt-7 w-full max-w-xl border-t border-border-muted/35 pt-5">
              <p className="mb-3 text-xs font-semibold text-muted">الممر الذي نخدمه</p>
              <CorridorRoute className="justify-center lg:justify-start" />
            </div>
          </div>
          <HeroVideo />
        </section>

        <section
          ref={roleCardsReveal}
          data-reveal
          aria-label="اختر نوع الحساب"
          className="w-full max-w-5xl"
        >
          <div className="mb-7 text-center">
            <p className="mb-2 text-sm font-semibold text-primary">انضم إلى كاسكال</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">اختر نوع الحساب</h2>
          </div>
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

        <HomePromoCards />
        <RoadDivider className="w-full max-w-5xl opacity-40" />
        <HowItWorks />
      </div>
    </main>
  )
}
