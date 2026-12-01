import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const baseClasses = [
  'relative inline-flex select-none items-center justify-center rounded-xl font-semibold',
  'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out not-disabled:hover:scale-[1.01] not-disabled:active:scale-[0.98]',
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait',
]

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground shadow-[0_12px_28px_-16px_rgba(95,228,143,0.9)] not-disabled:hover:-translate-y-0.5 not-disabled:hover:bg-primary/90 not-disabled:hover:shadow-[0_16px_32px_-14px_rgba(95,228,143,0.75)] not-disabled:active:translate-y-0 not-disabled:active:shadow-none',
  secondary:
    'border border-border/80 bg-secondary/80 text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] not-disabled:hover:-translate-y-0.5 not-disabled:hover:border-border not-disabled:hover:bg-surface-dark not-disabled:active:translate-y-0',
  ghost:
    'bg-transparent text-foreground not-disabled:hover:bg-surface not-disabled:active:bg-surface-dark',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-10 px-4',
  lg: 'h-12 px-6 text-base',
}

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}) {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className)
}
