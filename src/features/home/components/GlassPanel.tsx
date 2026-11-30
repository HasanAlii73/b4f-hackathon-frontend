import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function GlassPanel({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-xl border border-border/60 bg-surface/85 md:bg-surface/75 md:backdrop-blur-md',
        className,
      )}
    />
  )
}
