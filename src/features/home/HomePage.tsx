import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { PageLoader } from '@/components/PageLoader'
import { APP_NAME } from '@/lib/constants'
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
    <main className="relative flex min-h-svh flex-col items-center justify-center p-6 pb-20">
      <VideoBackground />
      <div className="relative z-10 flex w-full flex-col items-center gap-8">
        <GlassPanel className="px-6 py-4 text-center">
          <h1 className="text-3xl font-bold">{APP_NAME}</h1>
          <p className="mt-2 text-muted">نوصل حمولتك إلى شاحنة مسافرة أصلًا على الممر</p>
        </GlassPanel>
        <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
          {ROLE_CARDS.map((card) => (
            <RoleCard
              key={card.role}
              icon={card.icon}
              title={card.title}
              description={card.description}
              to="/register"
              state={{ role: card.role }}
              segments={card.segments}
            />
          ))}
        </div>
        <HowItWorks />
      </div>
    </main>
  )
}
