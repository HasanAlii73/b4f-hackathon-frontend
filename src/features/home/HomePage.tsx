import { Link, Navigate } from 'react-router'
import { Card } from '@/components/Card'
import { PageLoader } from '@/components/PageLoader'
import { APP_NAME } from '@/lib/constants'
import { useAuth } from '@/features/auth/useAuth'
import type { RegisterRole } from '@/types/domain'

const ROLE_CARDS: { role: RegisterRole; title: string; description: string }[] = [
  { role: 'shipper', title: 'التسجيل كشاحن', description: 'لديك محاصيل أو بضاعة تريد نقلها' },
  {
    role: 'driver',
    title: 'التسجيل كسائق',
    description: 'لديك شاحنة تسافر على ممر اللاذقية – دمشق',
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
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">{APP_NAME}</h1>
        <p className="mt-2 text-muted">نوصل حمولتك إلى شاحنة مسافرة أصلًا على الممر</p>
      </div>
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {ROLE_CARDS.map((card) => (
          <Card key={card.role} className="flex flex-col gap-3 p-6 text-center">
            <h2 className="text-xl font-semibold">{card.title}</h2>
            <p className="text-sm text-muted">{card.description}</p>
            <Link
              to="/register"
              state={{ role: card.role }}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              ابدأ الآن
            </Link>
          </Card>
        ))}
      </div>
    </main>
  )
}
