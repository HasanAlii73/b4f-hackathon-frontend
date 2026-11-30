import { cn } from '@/lib/cn'

const CORRIDOR_CITIES = ['اللاذقية', 'جبلة', 'بانياس', 'طرطوس', 'حمص', 'دمشق']

type CorridorRouteProps = {
  className?: string
}

export function CorridorRoute({ className }: CorridorRouteProps) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted', className)}>
      {CORRIDOR_CITIES.map((city, index) => (
        <span key={city} className="inline-flex items-center gap-3">
          {index > 0 && (
<<<<<<< HEAD
            <span
              aria-hidden="true"
              className="h-0 w-4 border-t border-dashed border-border-muted"
            />
=======
            <span aria-hidden="true" className="h-0 w-4 border-t border-dashed border-border-muted" />
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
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
