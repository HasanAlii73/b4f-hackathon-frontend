import { lazy, Suspense } from 'react'
import { Link, Outlet,useLocation } from 'react-router'
import { Card } from '@/components/Card'
import { RoadPattern } from '@/components/decor/RoadPattern'
import { BrandLink } from '@/components/layout/BrandLink'

const KaskalLogo = lazy(() => import('@/components/Kaskallogo'))

export function AuthLayout() {
  const isRegisterPage = useLocation().pathname === '/register'

  return (
    <div className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden p-4 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 start-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 end-0 size-[28rem] rounded-full bg-secondary/40 blur-3xl"
      />
      <RoadPattern className="opacity-[0.045]" />
      <div className="relative flex w-full flex-col items-center gap-6">
        <Suspense fallback={<BrandLink className="animate-enter" />}>
          <Link
            to="/"
            aria-label="العودة إلى الصفحة الرئيسية"
            className="block w-full max-w-xs rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <KaskalLogo loop className="w-full bg-transparent text-primary" />
          </Link>
        </Suspense>
        <Card className="animate-enter stagger-1 w-full max-w-md border-border/50 bg-gradient-to-b from-surface to-surface-dark/80 p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] sm:p-8">
          <Outlet />
        </Card>
      </div>
    </div>
  )
}
