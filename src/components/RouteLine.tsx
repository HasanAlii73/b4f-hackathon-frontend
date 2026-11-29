import { cn } from '@/lib/cn'
import type { City, Id } from '@/types/domain'

type RouteLineProps = {
  cities: City[]
  /** ids of the cities included in the selected route */
  highlightCityIds?: Id[]
  className?: string
}

// the six corridor cities as connected nodes; in RTL the first city sits on the right
export function RouteLine({ cities, highlightCityIds, className }: RouteLineProps) {
  const highlighted = new Set(highlightCityIds ?? [])
  const ordered = [...cities].sort((a, b) => a.corridorOrder - b.corridorOrder)

  return (
    <ol aria-label="مدن الممر" className={cn('flex items-start overflow-x-auto pb-1', className)}>
      {ordered.map((city, index) => {
        const active = highlighted.has(city.id)
        const next = ordered[index + 1]
        const segmentActive = next !== undefined && active && highlighted.has(next.id)
        return (
          <li key={city.id} className="flex min-w-14 flex-1 items-start">
            <div className="flex flex-col items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  'size-3 rounded-full border-2',
                  active ? 'border-primary bg-primary' : 'border-border-muted bg-surface-dark',
                )}
              />
              <span
                className={cn(
                  'max-w-16 text-center text-xs leading-tight',
                  active ? 'font-semibold text-foreground' : 'text-muted',
                )}
              >
                {city.name}
              </span>
            </div>
            {next && (
              <span
                aria-hidden="true"
                className={cn(
                  'mx-1 mt-1.5 h-0.5 flex-1 rounded-full',
                  segmentActive ? 'bg-primary' : 'bg-border-muted',
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
