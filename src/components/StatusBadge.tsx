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
  scheduled: 'bg-surface-dark/80 text-muted border-border-muted/70',
  in_progress: 'bg-secondary text-foreground border-border/80',
  completed: 'bg-primary/15 text-primary border-primary/40',
  cancelled: 'bg-danger/10 text-danger border-danger/40',
  open: 'bg-primary/15 text-primary border-primary/40',
  matched: 'bg-secondary text-foreground border-border/80',
  delivered: 'bg-primary/15 text-primary border-primary/40',
  pending: 'bg-surface-dark/80 text-muted border-border-muted/70',
  accepted: 'bg-primary/15 text-primary border-primary/40',
  rejected: 'bg-danger/10 text-danger border-danger/40',
}

const STATUS_DOTS: Record<AnyStatus, string> = {
  scheduled: 'bg-muted',
  in_progress: 'bg-foreground',
  completed: 'bg-primary',
  cancelled: 'bg-danger',
  open: 'bg-primary',
  matched: 'bg-foreground',
  delivered: 'bg-primary',
  pending: 'bg-muted',
  accepted: 'bg-primary',
  rejected: 'bg-danger',
}

type StatusBadgeProps = {
  status: AnyStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        STATUS_STYLES[status],
        className,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', STATUS_DOTS[status])} />
      {STATUS_LABELS[status]}
    </span>
  )
}
