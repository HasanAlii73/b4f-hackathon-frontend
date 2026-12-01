import { cn } from '@/lib/cn'

const CORRIDOR_CITIES = ['اللاذقية', 'جبلة', 'بانياس', 'طرطوس', 'حمص', 'دمشق']

type CorridorRouteProps = {
  className?: string
  variant?: 'inline' | 'path'
}

export function CorridorRoute({ className, variant = 'inline' }: CorridorRouteProps) {
  if (variant === 'path') {
    return (
      <div
        className={cn(
          'relative isolate rounded-2xl border border-primary/20 bg-surface-dark/30 px-4 py-4 sm:px-6 sm:py-5',
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="absolute start-[1.375rem] top-[1.375rem] bottom-[1.375rem] w-px bg-gradient-to-b from-primary/70 via-primary/35 to-primary/70 sm:inset-x-8 sm:top-[1.625rem] sm:bottom-auto sm:h-px sm:w-auto sm:bg-gradient-to-r"
        />
        <ol
          dir="rtl"
          aria-label="محطات ممر اللاذقية إلى دمشق"
          className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-0"
        >
          {CORRIDOR_CITIES.map((city, index) => {
            const isEndpoint = index === 0 || index === CORRIDOR_CITIES.length - 1

            return (
              <li
                key={city}
                className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:gap-2 sm:px-1"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 size-3 shrink-0 rounded-full border-2 border-primary ring-4 ring-surface-dark/80',
                    isEndpoint ? 'bg-primary' : 'bg-surface-dark',
                  )}
                />
                <span
                  className={cn(
                    'text-sm',
                    isEndpoint ? 'font-bold text-foreground' : 'font-medium text-muted',
                  )}
                >
                  {city}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  return (
    <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted', className)}>
      {CORRIDOR_CITIES.map((city, index) => (
        <span key={city} className="inline-flex items-center gap-3">
          {index > 0 && (
            <span
              aria-hidden="true"
              className="h-0 w-4 border-t border-dashed border-border-muted"
            />
          )}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary/70" />
            {city}
          </span>
        </span>
      ))}
    </p>
  )
}
