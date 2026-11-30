import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { RoadDivider } from '@/components/decor/RoadDivider'
import { RoadPattern } from '@/components/decor/RoadPattern'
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
<<<<<<< HEAD
    <main className="relative flex min-h-svh flex-col overflow-hidden">
      <VideoBackground />
      <RoadPattern />
      <RoadDivider className="absolute inset-x-0 top-0" />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-12 px-4 pb-20 pt-6 sm:px-6">
=======
    <main className="relative flex min-h-svh flex-col overflow-hidden px-4 pb-16 pt-6 sm:px-6">
      <VideoBackground />
      <RoadPattern />
      <RoadDivider className="absolute inset-x-0 top-0" />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-12">
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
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
        <RoadDivider className="w-full max-w-3xl" />
        <HowItWorks />
      </div>
    </main>
  )
}
