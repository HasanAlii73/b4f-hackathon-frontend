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
  const formSectionLayout = isRegisterPage
    ? 'lg:max-h-full lg:overflow-y-auto'
    : 'lg:flex lg:h-full lg:flex-col lg:justify-center lg:overflow-hidden'

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background lg:h-svh">
      <RoadPattern className="opacity-[0.045]" />
      <main
        dir="ltr"
        className="relative isolate grid flex-1 place-items-center overflow-hidden p-4 sm:p-6 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:place-items-stretch lg:p-0"
      >
        <div
          ref={containerRef}
          className="absolute inset-0 z-0 overflow-hidden bg-surface-dark after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:hidden after:w-[45%] after:bg-gradient-to-l after:from-surface after:to-transparent after:content-[''] lg:relative lg:inset-auto lg:col-start-1 lg:row-start-1 lg:h-full lg:w-full lg:after:block"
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
          <div
            className="absolute inset-0 bg-surface-dark/75 lg:bg-surface-dark/60"
          />
          <div
            dir="rtl"
            className="absolute inset-x-8 top-10 z-10 hidden max-w-xl text-start lg:block xl:top-16 xl:inset-x-12"
          >
            <img
              src={kaskalMarkGreen}
              alt=""
              className="animate-enter mb-5 size-12 drop-shadow-[0_0_16px_rgba(95,228,143,0.3)]"
            />
            <p className="animate-enter text-sm font-semibold text-primary">{APP_NAME}</p>
            <h1 className="animate-enter stagger-1 mt-2 text-3xl font-extrabold leading-relaxed text-foreground xl:text-5xl">
              {APP_TAGLINE}
            </h1>
          </div>
        </div>
        <section
          dir="rtl"
          className={`relative z-10 mx-auto w-full ${isRegisterPage ? 'max-w-2xl' : 'max-w-lg'} ${formSectionLayout} lg:col-start-2 lg:row-start-1 lg:px-8 lg:py-4 lg:justify-self-center`}
        >
          <Suspense fallback={<BrandLink className="animate-enter" />}>
            <Link
              to="/"
              aria-label="العودة إلى الصفحة الرئيسية"
              className="mx-auto mb-3 block w-full max-w-[14rem] rounded-lg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:mb-4 lg:mb-2 lg:max-w-[11rem]"
            >
              <KaskalLogo loop className="w-full bg-transparent text-primary" />
            </Link>
          </Suspense>
          <Card className="animate-enter stagger-1 w-full border-border/50 bg-none bg-surface/95 p-5 shadow-2xl backdrop-blur-sm sm:p-7 lg:p-5">
            <Outlet />
          </Card>
        </section>
      </main>
    </div>
  )
}
