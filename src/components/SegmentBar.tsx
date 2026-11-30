import { cn } from '@/lib/cn'
import { formatKg } from '@/lib/format'
import type { Segment } from '@/types/domain'

type SegmentBarProps = {
  segments: Segment[]
  capacityKg: number
  /** inclusive range of segment fromOrder values to highlight */
  highlightFromOrder?: number
  highlightToOrder?: number
  className?: string
}

function remainingRatio(remainingKg: number, capacityKg: number) {
  if (!Number.isFinite(capacityKg) || capacityKg <= 0) return 0
  return Math.min(100, Math.max(0, (remainingKg / capacityKg) * 100))
}

// one block per trip segment; the green fill is the remaining capacity share
export function SegmentBar({
  segments,
  capacityKg,
  highlightFromOrder,
  highlightToOrder,
  className,
}: SegmentBarProps) {
  if (segments.length === 0) return null
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {segments.map((segment) => {
        const ratio = remainingRatio(segment.remainingKg, capacityKg)
        const highlighted =
          highlightFromOrder !== undefined &&
          highlightToOrder !== undefined &&
          segment.fromOrder >= highlightFromOrder &&
          segment.fromOrder <= highlightToOrder
        return (
          <li key={`${segment.fromOrder}-${segment.toOrder}`} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="flex items-baseline gap-2 text-foreground">
                {segment.fromCityName} <span aria-hidden="true">←</span> {segment.toCityName}
                {highlighted && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                    ضمن مسارك
                  </span>
                )}
              </span>
              <span className="shrink-0 text-xs text-muted">
                متبقي {formatKg(segment.remainingKg)}
              </span>
            </div>
            <div
              role="img"
              aria-label={`السعة المتبقية بين ${segment.fromCityName} و${segment.toCityName}: ${formatKg(segment.remainingKg)} من ${formatKg(capacityKg)}`}
              className="h-2 overflow-hidden rounded-full bg-surface-dark"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${ratio}%` }}
              />
            </div>
            <span className="text-xs text-muted">مستخدم {formatKg(segment.usedKg)}</span>
          </li>
        )
      })}
    </ul>
  )
}
