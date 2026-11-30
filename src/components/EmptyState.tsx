import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type EmptyStateProps = {
  title: string
  description?: string
  /** optional action, e.g. a Button or ButtonLink */
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'animate-fade-in flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-muted/70 bg-surface/35 px-6 py-12 text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-2xl border border-border-muted/60 bg-surface-dark/70 text-primary shadow-card"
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
      <p className="text-base font-semibold text-foreground">{title}</p>
      {description && <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
