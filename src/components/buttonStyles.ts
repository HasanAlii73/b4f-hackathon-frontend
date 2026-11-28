import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const baseClasses = [
  'inline-flex items-center justify-center rounded-lg font-semibold transition-colors',
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-wait',
]

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground not-disabled:hover:bg-primary/85',
  secondary:
    'bg-secondary text-foreground border border-border-muted not-disabled:hover:bg-surface-dark',
  ghost: 'bg-transparent text-foreground not-disabled:hover:bg-surface',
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
