import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { formatKg } from '@/lib/format'
import { REQUEST_STATUS_LABELS, TRIP_STATUS_LABELS } from './helpers'
import type { RequestStatus, TripStatus } from '@/types/domain'

// TODO: swap these local components for shared RouteLine/Select/EmptyState/StatusBadge once Hasan merges
type SelectFieldProps = ComponentProps<'select'> & {
  label: string
  error?: string
  hint?: string
  containerClassName?: string
}
export function SelectField({
  label,
  error,
  hint,
  containerClassName,
  className,
  id,
  required,
  children,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SelectFieldProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const errorId = `${selectId}-error`
  const hintId = `${selectId}-hint`
  const messageId = error ? errorId : hint ? hintId : undefined
  const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col gap-2', containerClassName)}>
      <label htmlFor={selectId} className="text-sm font-semibold text-foreground/90">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 text-danger">
            *
          </span>
        )}
      </label>
      <select
        {...props}
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'min-h-11 w-full rounded-xl border border-border/70 bg-surface-dark/80 px-3.5 text-start text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)] transition-[border-color,box-shadow,background-color] duration-200 ease-out hover:border-border focus-visible:border-primary focus-visible:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50',
          error &&
            'border-danger/70 bg-danger/5 focus-visible:border-danger focus-visible:ring-danger/20',
          className,
        )}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <svg
            viewBox="0 0 20 20"
            className="mt-0.5 size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7.5" />
            <path d="M10 6.5v4.5M10 13.6h.01" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-muted/90">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function RouteLine({
  stops,
  className,
}: {
  stops: { cityName: string }[]
  className?: string
}) {
  if (stops.length === 0) return <span className="text-muted">—</span>
  return (
    <div className={cn('flex flex-wrap items-center gap-2 text-sm font-semibold', className)}>
      {stops.map((stop, index) => (
        <span key={`${stop.cityName}-${index}`} className="flex items-center gap-2">
          {index > 0 && (
            <span className="text-muted" aria-hidden="true">
              ←
            </span>
          )}
          <span className="rounded-lg border border-border-muted/70 bg-surface-dark/70 px-3 py-1.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
            {stop.cityName}
          </span>
        </span>
      ))}
    </div>
  )
}

const TRIP_STATUS_CLASSES: Record<TripStatus, string> = {
  scheduled: 'bg-surface-dark/80 text-muted border-border-muted/70',
  in_progress: 'bg-primary/10 text-primary border-primary/35',
  completed: 'bg-primary/15 text-primary border-primary/40',
  cancelled: 'bg-danger/10 text-danger border-danger/35',
}
const TRIP_STATUS_DOTS: Record<TripStatus, string> = {
  scheduled: 'bg-muted',
  in_progress: 'bg-primary',
  completed: 'bg-primary',
  cancelled: 'bg-danger',
}
export function StatusBadge({ status }: { status: TripStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold',
        TRIP_STATUS_CLASSES[status],
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', TRIP_STATUS_DOTS[status])} />
      {TRIP_STATUS_LABELS[status]}
    </span>
  )
}

const REQUEST_STATUS_CLASSES: Record<RequestStatus, string> = {
  pending: 'bg-surface-dark/80 text-muted border-border-muted/70',
  accepted: 'bg-primary/10 text-primary border-primary/35',
  rejected: 'bg-danger/10 text-danger border-danger/35',
  delivered: 'bg-primary/15 text-primary border-primary/40',
  cancelled: 'bg-surface-dark/80 text-muted border-border-muted/70',
}
const REQUEST_STATUS_DOTS: Record<RequestStatus, string> = {
  pending: 'bg-muted',
  accepted: 'bg-primary',
  rejected: 'bg-danger',
  delivered: 'bg-primary',
  cancelled: 'bg-muted',
}
export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold',
        REQUEST_STATUS_CLASSES[status],
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', REQUEST_STATUS_DOTS[status])}
      />
      {REQUEST_STATUS_LABELS[status]}
    </span>
  )
}

export function SegmentBar({
  fromCityName,
  toCityName,
  usedKg,
  remainingKg,
  className,
}: {
  fromCityName: string
  toCityName: string
  usedKg: number
  remainingKg: number
  className?: string
}) {
  const total = usedKg + remainingKg
  const percent = total > 0 ? Math.min(100, Math.round((usedKg / total) * 100)) : 0
  return (
    <div
      className={cn('rounded-xl border border-border-muted/60 bg-surface-dark/60 p-3', className)}
    >
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold">
          {fromCityName}{' '}
          <span className="text-muted" aria-hidden="true">
            ←
          </span>{' '}
          {toCityName}
        </span>
        <span className="text-xs tabular-nums text-muted">
          {formatKg(usedKg)} / {formatKg(total)} • {percent}%
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-surface shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`السعة المستخدمة بين ${fromCityName} و${toCityName}`}
      >
        <div
          className="h-full rounded-full bg-gradient-to-l from-primary to-primary/70 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="animate-fade-in rounded-2xl border border-dashed border-border-muted/70 bg-surface/40 p-10 text-center shadow-card">
      <span
        aria-hidden="true"
        className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border border-border-muted/60 bg-surface-dark/70 text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 21V5.5L12 3l5 2.5V21" />
          <path d="M10 21v-5h4v5" />
          <path d="M3 21h18" strokeDasharray="2 3" />
        </svg>
      </span>
      <p className="font-bold">{title}</p>
      {description && <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}
