import { useId, type ReactNode } from 'react'
import { APP_NAME } from '@/lib/constants'
import { useRevealOnScroll } from '@/lib/useRevealOnScroll'
import { GlassPanel } from './GlassPanel'
import { CodeIcon, ChatIcon, MatchIcon, PublishIcon } from './howItWorksIcons'

const STEPS: { title: string; description: string; icon: ReactNode }[] = [
  {
    title: 'انشر حمولتك',
    description: 'حدّد نوع الحمولة ووزنها ومدينتي التحميل والتفريغ.',
    icon: <PublishIcon className="size-6" />,
  },
  {
    title: 'نطابقها مع شاحنة',
    description: 'نعرض لك الشاحنات المسافرة أصلاً على طريقك وبسعر الكيلوغرام.',
    icon: <MatchIcon className="size-6" />,
  },
  {
    title: 'اقبل واتفق',
    description: 'يقبل السائق الطلب، فيظهر التواصل عبر واتساب ورمز التسليم.',
    icon: <ChatIcon className="size-6" />,
  },
  {
    title: 'سلّم بالرمز',
    description: 'يعطي المستلم الرمز للسائق عند التفريغ، فيُغلق الطلب.',
    icon: <CodeIcon className="size-6" />,
  },
]

export function HowItWorks() {
  const headingId = useId()
  const reveal = useRevealOnScroll<HTMLElement>()
  const stepsReveal = useRevealOnScroll<HTMLOListElement>()

  return (
    <section
      ref={reveal}
      id="home-how-it-works"
      data-reveal
      aria-labelledby={headingId}
      className="w-full max-w-6xl rounded-3xl border border-border/30 bg-surface-dark/25 px-4 py-8 shadow-card sm:rounded-[2rem] sm:px-8 sm:py-10 lg:px-10"
    >
      <div className="text-center">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/40 bg-surface/50 px-3 py-1 text-xs font-semibold text-primary">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          أربع خطوات فقط
        </p>
        <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
          كيف يعمل {APP_NAME}؟
        </h2>
      </div>
      <div className="relative mt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-0 flex justify-center sm:hidden"
        >
          <span className="h-full w-0 border-s border-dashed border-border-muted opacity-50" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute start-[12.5%] end-[12.5%] top-12 hidden h-px border-t border-dashed border-border-muted/70 lg:block"
        />
        <ol
          ref={stepsReveal}
          data-reveal-stagger
          className="relative grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative">
              <GlassPanel className="group flex h-full flex-col items-center gap-3 p-5 text-center transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card-hover motion-reduce:hover:translate-y-0">
                <span className="relative flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-surface-dark text-primary shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-transform duration-300 group-hover:scale-105"
                  >
                    {step.icon}
                  </span>
                  <span className="absolute -end-2 -top-2 flex size-6 items-center justify-center rounded-full border border-primary/40 bg-background text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.description}</p>
              </GlassPanel>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
