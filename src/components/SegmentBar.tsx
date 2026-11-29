import { cn } from '@/lib/cn'
import { formatKg } from '@/lib/format'
import type { Segment } from '@/types/domain'

type SegmentBarProps = {
  segments: Segment[]
  capacityKg: number
  className?: string
}

function remainingRatio(remainingKg: number, capacityKg: number) {
  if (!Number.isFinite(capacityKg) || capacityKg <= 0) return 0
  return Math.min(100, Math.max(0, (remainingKg / capacityKg) * 100))
}

// one block per trip segment; the green fill is the remaining capacity share
export function SegmentBar({ segments, capacityKg, className }: SegmentBarProps) {
  if (segments.length === 0) return null
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {segments.map((segment) => {
        const ratio = remainingRatio(segment.remainingKg, capacityKg)
        return (
          <li key={`${segment.fromOrder}-${segment.toOrder}`} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-foreground">
                {segment.fromCityName} <span aria-hidden="true">←</span> {segment.toCityName}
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
