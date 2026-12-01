import { useEffect, useState } from 'react'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { ButtonLink } from '@/components/ButtonLink'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'
import './MotionGraphicsHero.css'

export function MotionGraphicsHero() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(preference.matches)
    preference.addEventListener('change', updatePreference)

    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  return (
    <section
      id="home-hero"
      aria-labelledby="home-hero-title"
      className="home-hero relative isolate grid w-full items-center gap-8 overflow-hidden rounded-3xl border border-primary/20 px-5 py-10 shadow-glow sm:px-8 sm:py-12 lg:min-h-[38rem] lg:grid-cols-2 lg:gap-4 lg:rounded-[2rem] lg:px-12"
    >
      <div
        aria-hidden="true"
        className="home-hero__glow pointer-events-none absolute -start-20 bottom-0 size-[28rem] rounded-full"
      />

      <div
        className="home-hero__art relative z-10 flex min-h-64 items-center justify-center sm:min-h-80 lg:min-h-[30rem]"
        aria-hidden="true"
      >
        <div className="home-hero__video-frame">
          <video
            className="home-hero__video"
            src="/videos/sideTruckVideo.mp4"
            autoPlay={!prefersReducedMotion}
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="home-hero__video-shade" />
        </div>
      </div>

      <div className="home-hero__copy relative z-10 flex flex-col items-start text-start">
        <div className="mb-7 flex items-center gap-3">
          <img
            src={kaskalMarkGreen}
            alt=""
            className="size-11 drop-shadow-[0_0_16px_rgba(95,228,143,0.35)] sm:size-14"
          />
          <div>
            <p className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {APP_NAME}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-primary">{APP_TAGLINE}</p>
          </div>
        </div>

        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-surface-dark/55 px-3.5 py-1.5 text-xs font-semibold text-primary backdrop-blur-sm sm:text-sm">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          ممر اللاذقية – دمشق
        </p>
        <h1
          id="home-hero-title"
          className="max-w-xl text-3xl font-extrabold leading-[1.4] tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          حمولتك تسافر مع شاحنة على الطريق نفسه
        </h1>
        <p className="mt-4 max-w-lg text-base leading-8 text-muted sm:text-lg">
          نصل الشاحنين بالسائقين على ممر اللاذقية – دمشق، لرحلات أوفر وحمولات تستفيد من كل طريق.
        </p>
        <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink to="/register" state={{ role: 'shipper' }} size="lg">
            ابدأ كشاحن
          </ButtonLink>
          <ButtonLink to="/register" state={{ role: 'driver' }} variant="secondary" size="lg">
            ابدأ كسائق
          </ButtonLink>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 bottom-4 border-t border-primary/15 sm:inset-x-8 lg:inset-x-12"
      />
      <p className="absolute bottom-6 start-8 z-10 hidden text-[0.65rem] font-semibold tracking-[0.2em] text-primary/65 sm:block lg:start-12">
        KASCAL · LATTAKIA — DAMASCUS
      </p>
      <p className="absolute bottom-6 end-8 z-10 hidden text-xs font-semibold text-muted/80 sm:block lg:end-12">
        الطريق نفسه، فرصة أفضل
      </p>
    </section>
  )
}
