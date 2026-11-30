import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function GlassPanel({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-2xl border border-border/50 bg-gradient-to-b from-surface/85 to-surface-dark/70 shadow-card backdrop-blur-md',
        className,
      )}
    />
  )
}
