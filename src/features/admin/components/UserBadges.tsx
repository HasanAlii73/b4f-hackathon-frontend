import type { UserRole } from '@/types'
import { ROLE_LABELS } from '@/layouts/navItems'
import { cn } from '@/lib/cn'

const ACTIVE_STYLES = {
  active: 'bg-primary/15 text-primary border-primary/40',
  disabled: 'bg-danger/10 text-danger border-danger/40',
} as const

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-border-muted bg-surface-dark px-2.5 py-0.5 text-xs font-semibold text-foreground',
        className,
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  )
}

export function ActiveBadge({ isActive, className }: { isActive: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        ACTIVE_STYLES[isActive ? 'active' : 'disabled'],
        className,
      )}
    >
      {isActive ? 'نشط' : 'معطّل'}
    </span>
  )
}
