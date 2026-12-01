import { lazy, Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { Card } from '@/components/Card'
import { RoadPattern } from '@/components/decor/RoadPattern'
import { BrandLink } from '@/components/layout/BrandLink'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { useVideoPlayback } from '@/features/home/components/useVideoPlayback'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'

const KaskalLogo = lazy(() => import('@/components/Kaskallogo'))

export function AuthLayout() {
  const isRegisterPage = useLocation().pathname === '/register'
  const { containerRef, videoRef, showVideo, markFailed } = useVideoPlayback()

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background">
      <RoadPattern className="opacity-[0.045]" />
      <main
        dir="ltr"
        className="relative isolate grid flex-1 place-items-center overflow-hidden p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(27rem,0.95fr)] lg:gap-10 lg:px-10 lg:py-8"
      >
        <div
          ref={containerRef}
          className="absolute inset-0 z-0 overflow-hidden bg-surface-dark lg:relative lg:inset-auto lg:col-start-1 lg:row-start-1 lg:h-[min(78svh,48rem)] lg:min-h-[32rem] lg:w-full lg:rounded-3xl lg:border lg:border-border-muted/50 lg:shadow-2xl"
        >
          <img
            src="/homepageCardsImages/trucks.jpg"
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          {showVideo && (
            <video
              ref={videoRef}
              aria-hidden="true"
              src="/videos/truckvid.mp4"
              className="absolute inset-0 size-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/homepageCardsImages/trucks.jpg"
              onError={markFailed}
            />
          )}
          <div className="absolute inset-0 bg-background/70 lg:bg-background/25" />
          <div
            dir="rtl"
            className="absolute bottom-8 left-8 hidden max-w-sm items-center gap-3 rounded-2xl border border-white/15 bg-surface-dark/90 px-4 py-3 shadow-xl backdrop-blur-md lg:flex"
          >
            <img src={kaskalMarkGreen} alt="" className="size-10 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-primary">{APP_NAME}</p>
              <p className="text-lg font-bold text-foreground">{APP_TAGLINE}</p>
            </div>
          </div>
        </div>
        <section
          dir="rtl"
          className={`relative z-10 mx-auto w-full ${isRegisterPage ? 'max-w-2xl' : 'max-w-lg'} lg:col-start-2 lg:row-start-1 lg:justify-self-center`}
        >
          <Suspense fallback={<BrandLink className="animate-enter" />}>
            <Link
              to="/"
              aria-label="العودة إلى الصفحة الرئيسية"
              className="mx-auto mb-4 block w-full max-w-xs rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:mb-6"
            >
              <KaskalLogo loop className="w-full bg-transparent text-primary" />
            </Link>
          </Suspense>
          <Card className="animate-enter stagger-1 w-full border-border/50 bg-none bg-surface/95 p-5 shadow-2xl backdrop-blur-sm sm:p-7">
            <Outlet />
          </Card>
        </section>
      </main>
    </div>
  )
}
