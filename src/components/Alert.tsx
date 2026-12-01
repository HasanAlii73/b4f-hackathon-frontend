import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function Alert({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role="alert"
      {...props}
      className={cn(
        'animate-fade-in rounded-xl border border-danger/35 border-s-4 border-s-danger bg-danger/10 p-3.5 text-sm leading-relaxed text-danger shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]',
        className,
      )}
    />
  )
}
