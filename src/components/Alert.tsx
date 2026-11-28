import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function Alert({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role="alert"
      {...props}
      className={cn(
        'rounded-lg border border-danger bg-surface-dark p-3 text-sm text-danger',
        className,
      )}
    />
  )
}
