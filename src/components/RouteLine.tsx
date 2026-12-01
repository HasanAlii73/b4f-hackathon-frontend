import { cn } from '@/lib/cn'
import type { City, Id } from '@/types/domain'

type RouteLineProps = {
  cities: City[]
  /** ids of the cities included in the selected route */
  highlightCityIds?: Id[]
  /** ids of the cities where the truck actually stops; other cities render dimmed and hollow */
  stopCityIds?: Id[]
  className?: string
}

// the six corridor cities as connected nodes; in RTL the first city sits on the right
export function RouteLine({ cities, highlightCityIds, stopCityIds, className }: RouteLineProps) {
  const highlighted = new Set(highlightCityIds ?? [])
  const stops = stopCityIds === undefined ? null : new Set(stopCityIds)
  const ordered = [...cities].sort((a, b) => a.corridorOrder - b.corridorOrder)

  return (
    <ol aria-label="مدن الممر" className={cn('flex items-start overflow-x-auto pb-1', className)}>
      {ordered.map((city, index) => {
        const active = highlighted.has(city.id)
        const isStop = stops === null || stops.has(city.id)
        const dimmed = stops !== null && !isStop
        const next = ordered[index + 1]
        const segmentActive = next !== undefined && active && highlighted.has(next.id)
        return (
          <li key={city.id} className="flex min-w-16 flex-1 items-start">
            <div className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'size-3.5 rounded-full border-2 transition-colors duration-300',
                  active
                    ? 'border-primary bg-primary ring-4 ring-primary/15'
                    : dimmed
                      ? 'border-border-muted/70 bg-transparent'
                      : stops !== null
                        ? 'border-border bg-border'
                        : 'border-border-muted bg-surface-dark',
                )}
              />
              <span
                className={cn(
                  'max-w-16 text-center text-xs leading-tight transition-colors duration-300',
                  active
                    ? 'font-semibold text-foreground'
                    : dimmed || stops === null
                      ? 'text-muted/80'
                      : 'text-foreground',
                )}
              >
                {city.name}
              </span>
            </div>
            {next && (
              <span
                aria-hidden="true"
                className={cn(
                  'mx-1.5 mt-1.5 h-0.5 flex-1 rounded-full transition-colors duration-300',
                  segmentActive
                    ? 'bg-gradient-to-l from-primary to-primary/40'
                    : 'bg-border-muted/60',
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
