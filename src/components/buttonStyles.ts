import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse'
export type ButtonSize = 'sm' | 'md' | 'lg'

const baseClasses = [
  'inline-flex items-center justify-center rounded-lg font-semibold transition-colors duration-150 motion-reduce:transition-none',
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait',
]

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground not-disabled:hover:bg-primary-hover',
  secondary:
    'bg-secondary text-foreground border border-border-strong not-disabled:hover:bg-surface-muted',
  ghost: 'bg-transparent text-foreground not-disabled:hover:bg-surface-muted',
  inverse:
    'bg-transparent text-nav-foreground border border-nav-muted not-disabled:hover:bg-white/10 focus-visible:ring-primary focus-visible:ring-offset-nav',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4',
  lg: 'h-12 px-6 text-lg',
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
