import { useId, type ReactNode } from 'react'
import { APP_NAME } from '@/lib/constants'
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

  return (
    <section aria-labelledby={headingId} className="w-full max-w-5xl">
      <h2 id={headingId} className="text-center text-2xl font-bold">
        كيف يعمل {APP_NAME}؟
      </h2>
      <div className="relative mt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-0 flex justify-center sm:hidden"
        >
          <span className="h-full w-0 border-s border-dashed border-border-muted opacity-60" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute start-[12.5%] end-[12.5%] top-11 hidden h-px border-t border-dashed border-border-muted opacity-60 lg:block"
        />
        <ol className="relative grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative">
              <GlassPanel className="flex h-full flex-col items-center gap-3 p-5 text-center">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded-xl border border-border-muted bg-surface-dark text-primary"
                  >
                    {step.icon}
                  </span>
                  <span className="text-sm font-bold text-primary">{index + 1}</span>
                </span>
                <h3 className="text-base font-semibold">{step.title}</h3>
                <p className="text-sm text-muted">{step.description}</p>
              </GlassPanel>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
