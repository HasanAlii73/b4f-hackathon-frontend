import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

// TODO: swap for shared Select once Hasan merges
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
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      <label htmlFor={selectId} className="text-sm font-semibold text-foreground">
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
          'min-h-12 w-full rounded-lg border border-border bg-surface-dark px-3 text-start text-foreground transition-colors',
          'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:border-primary',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-danger focus-visible:ring-danger focus-visible:border-danger',
          className,
        )}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
