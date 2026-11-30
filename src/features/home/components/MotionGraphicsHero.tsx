import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import { ButtonLink } from '@/components/ButtonLink'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'
import './MotionGraphicsHero.css'

export function MotionGraphicsHero() {
  return (
    <section
      id="home-hero"
      aria-labelledby="home-hero-title"
      className="motion-hero relative isolate flex min-h-[38rem] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-primary/20 px-5 py-14 text-center shadow-glow sm:min-h-[42rem] sm:px-10 lg:rounded-[2rem]"
    >
      <div aria-hidden="true" className="motion-hero__grid absolute inset-0" />
      <svg
        aria-hidden="true"
        focusable="false"
        className="motion-hero__network pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 1200 680"
        preserveAspectRatio="none"
      >
        <path d="M0 164H215V270H435V120H780V226H1000V146H1200" />
        <path d="M0 460H170V366H390V520H670V408H910V530H1200" />
        <path d="M98 0V164M435 120V0M780 226V0M1000 146V0M170 366V680M390 520V680M670 408V680M910 530V680" />
        <path
          className="motion-hero__route-dash"
          d="M0 164H215V270H435V120H780V226H1000V146H1200"
        />
        <circle cx="215" cy="164" r="4" />
        <circle cx="435" cy="270" r="4" />
        <circle cx="780" cy="120" r="4" />
        <circle cx="1000" cy="226" r="4" />
        <circle cx="390" cy="366" r="4" />
        <circle cx="910" cy="408" r="4" />
      </svg>

      <div
        aria-hidden="true"
        className="motion-hero__frame pointer-events-none absolute inset-4 sm:inset-6"
      >
        <span className="motion-hero__frame-light motion-hero__frame-light--top" />
        <span className="motion-hero__frame-light motion-hero__frame-light--bottom" />
      </div>

      <div className="relative z-10 mb-32 flex max-w-3xl flex-col items-center sm:mb-36">
        <div className="motion-hero__brand mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
          <img
            src={kaskalMarkGreen}
            alt=""
            className="motion-hero__brand-mark size-12 drop-shadow-[0_0_16px_rgba(95,228,143,0.42)] sm:size-16"
          />
          <div className="text-start">
            <p className="motion-hero__brand-name text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              {APP_NAME}
            </p>
            <p className="motion-hero__tagline mt-1 text-sm font-semibold text-primary sm:text-base">
              {APP_TAGLINE}
            </p>
          </div>
        </div>

        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-surface-dark/55 px-3.5 py-1.5 text-xs font-semibold text-primary backdrop-blur-sm sm:text-sm">
          <span
            aria-hidden="true"
            className="motion-hero__live-dot size-1.5 rounded-full bg-primary"
          />
          ممر اللاذقية – دمشق
        </p>
        <h1
          id="home-hero-title"
          className="motion-hero__headline max-w-2xl text-2xl font-extrabold leading-[1.5] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]"
        >
          نوصل حمولتك إلى شاحنة مسافرة أصلًا على الممر
        </h1>
        <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <ButtonLink to="/register" state={{ role: 'shipper' }} size="lg">
            ابدأ كشاحن
          </ButtonLink>
          <ButtonLink to="/register" state={{ role: 'driver' }} variant="secondary" size="lg">
            ابدأ كسائق
          </ButtonLink>
        </div>
      </div>

      <div aria-hidden="true" className="motion-hero__truck-lane absolute inset-x-0 bottom-9" />
      <div aria-hidden="true" className="motion-hero__truck">
        <img src="/truck.svg" alt="" />
      </div>

      <p className="absolute bottom-5 start-8 z-10 hidden text-[0.65rem] font-semibold tracking-[0.2em] text-primary/65 sm:block">
        KASCAL · LATTAKIA — DAMASCUS
      </p>
      <p className="absolute bottom-5 end-8 z-10 hidden text-xs font-semibold text-muted/80 sm:block">
        الطريق نفسه، فرصة أفضل
      </p>
    </section>
  )
}
