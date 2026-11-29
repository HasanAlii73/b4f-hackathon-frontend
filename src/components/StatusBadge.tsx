import { cn } from '@/lib/cn'
import type { LoadStatus, RequestStatus, TripStatus } from '@/types/domain'

type AnyStatus = TripStatus | LoadStatus | RequestStatus

const STATUS_LABELS: Record<AnyStatus, string> = {
  scheduled: 'مجدولة',
  in_progress: 'جارية',
  completed: 'مكتملة',
  cancelled: 'ملغاة',
  open: 'متاحة',
  matched: 'تمت المطابقة',
  delivered: 'تم التسليم',
  pending: 'قيد الانتظار',
  accepted: 'مقبول',
  rejected: 'مرفوض',
}

const STATUS_STYLES: Record<AnyStatus, string> = {
  scheduled: 'bg-surface-dark text-muted border-border-muted',
  in_progress: 'bg-secondary text-foreground border-border',
  completed: 'bg-primary/15 text-primary border-primary/40',
  cancelled: 'bg-danger/10 text-danger border-danger/40',
  open: 'bg-primary/15 text-primary border-primary/40',
  matched: 'bg-secondary text-foreground border-border',
  delivered: 'bg-primary/15 text-primary border-primary/40',
  pending: 'bg-surface-dark text-muted border-border-muted',
  accepted: 'bg-primary/15 text-primary border-primary/40',
  rejected: 'bg-danger/10 text-danger border-danger/40',
}

type StatusBadgeProps = {
  status: AnyStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        STATUS_STYLES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
