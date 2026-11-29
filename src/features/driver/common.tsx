import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { TRIP_STATUS_LABELS } from './helpers'
import type { TripStatus } from '@/services/driver/types'

// TODO: swap these local components for shared RouteLine/Select/EmptyState/StatusBadge once Hasan merges
type SelectFieldProps = ComponentProps<'select'> & { label: string; error?: string; hint?: string; containerClassName?: string }
export function SelectField({ label, error, hint, containerClassName, className, id, required, children, 'aria-describedby': ariaDescribedBy, ...props }: SelectFieldProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const errorId = `${selectId}-error`
  const hintId = `${selectId}-hint`
  const messageId = error ? errorId : hint ? hintId : undefined
  const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      <label htmlFor={selectId} className="text-sm font-semibold text-foreground">
        {label}{required && <span aria-hidden="true" className="ms-1 text-danger">*</span>}
      </label>
      <select {...props} id={selectId} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy}
        className={cn('min-h-12 w-full rounded-lg border border-border bg-surface-dark px-3 text-start text-foreground transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50', error && 'border-danger focus-visible:ring-danger focus-visible:border-danger', className)}>
        {children}
      </select>
      {error ? <p id={errorId} role="alert" className="text-sm text-danger">{error}</p> : hint ? <p id={hintId} className="text-sm text-muted">{hint}</p> : null}
    </div>
  )
}

export function RouteLine({ stops, className }: { stops: { cityName: string }[]; className?: string }) {
  if (stops.length === 0) return <span className="text-muted">—</span>
  return (
    <div className={cn('flex flex-wrap items-center gap-2 text-sm font-semibold', className)}>
      {stops.map((stop, index) => (
        <span key={`${stop.cityName}-${index}`} className="flex items-center gap-2">
          {index > 0 && <span className="text-muted" aria-hidden="true">←</span>}
          <span className="rounded-lg border border-border-muted bg-surface-dark px-3 py-1.5">{stop.cityName}</span>
        </span>
      ))}
    </div>
  )
}

const TRIP_STATUS_CLASSES: Record<TripStatus, string> = {
  scheduled: 'bg-surface-dark text-muted',
  in_progress: 'bg-primary/10 text-primary',
  completed: 'bg-primary/15 text-primary',
  cancelled: 'bg-danger/10 text-danger',
}
export function StatusBadge({ status }: { status: TripStatus }) {
  return <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-bold', TRIP_STATUS_CLASSES[status])}>{TRIP_STATUS_LABELS[status]}</span>
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-8 text-center">
      <p className="font-bold">{title}</p>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
