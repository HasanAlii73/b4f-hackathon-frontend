import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'relative rounded-2xl border border-border/60 bg-gradient-to-b from-surface to-surface/90 p-6 shadow-card',
        'transition-[border-color,box-shadow,background-color] duration-300 ease-out',
        className,
      )}
    />
  )
}
