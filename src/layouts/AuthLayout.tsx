import { Outlet, useLocation } from 'react-router'
import { Card } from '@/components/Card'
import { RoadPattern } from '@/components/decor/RoadPattern'
import { BrandLink } from '@/components/layout/BrandLink'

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
      <div className="relative flex w-full flex-col items-center gap-4">
        <BrandLink className="animate-enter" />
        <Card
          className={`animate-enter stagger-1 w-full max-w-md border-border/50 bg-gradient-to-b from-surface to-surface-dark/80 p-5 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] sm:p-6 ${
            isRegisterPage ? 'max-h-none overflow-visible' : 'max-h-none overflow-y-auto sm:max-h-[calc(100svh-7rem)]'
          }`}
        >
          <Outlet />
        </Card>
      </div>
    </div>
  )
}
