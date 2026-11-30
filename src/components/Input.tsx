import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type InputProps = ComponentProps<'input'> & {
  label: string
  error?: string
  hint?: string
  containerClassName?: string
}

export function Input({
  label,
  error,
  hint,
  containerClassName,
  className,
  id,
  required,
  'aria-describedby': ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const messageId = error ? errorId : hint ? hintId : undefined
  const describedBy = [ariaDescribedBy, messageId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-2', containerClassName)}>
      <label htmlFor={inputId} className="text-sm font-semibold text-foreground/90">
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 text-danger">
            *
          </span>
        )}
      </label>
      <input
        {...props}
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'h-11 w-full rounded-xl border border-border/70 bg-surface-dark/80 px-3.5 text-start text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)] placeholder:text-muted/70',
          'transition-[border-color,box-shadow,background-color] duration-200 ease-out',
          'hover:border-border',
          'focus-visible:border-primary focus-visible:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/15',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error &&
            'border-danger/70 bg-danger/5 focus-visible:border-danger focus-visible:ring-danger/20',
          className,
        )}
      />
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
      ) : (
        hint && (
          <p id={hintId} className="text-sm text-muted/90">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
