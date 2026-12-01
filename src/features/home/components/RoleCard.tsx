import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { GlassPanel } from './GlassPanel'
import type { RegisterRole } from '@/types/domain'

type RoleCardProps = {
  icon: ReactNode
  title: string
  description: string
  to: string
  state: { role: RegisterRole }
  segments: boolean[]
}

export function RoleCard({ icon, title, description, to, state, segments }: RoleCardProps) {
  const isShipper = state.role === 'shipper'

  return (
    <GlassPanel
      className={cn(
        'group relative flex h-full min-h-56 flex-col gap-6 overflow-hidden p-5 text-start transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-glow focus-within:-translate-y-1 motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0 sm:p-6',
        isShipper
          ? 'border-primary/45 from-primary/10 to-surface-dark/75 hover:border-primary/60 focus-within:border-primary/60'
          : 'border-secondary/80 from-secondary/40 to-surface-dark/85 hover:border-primary/35 focus-within:border-primary/35',
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-16 size-40 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-6 start-0 w-1 rounded-full',
          isShipper ? 'bg-primary/80' : 'bg-secondary',
        )}
      />
      <div className="relative flex items-start gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-14 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-transform duration-300 group-hover:scale-105',
            isShipper
              ? 'border-primary/35 from-primary/20 to-surface-dark text-primary'
              : 'border-secondary/70 from-secondary/70 to-surface-dark text-primary',
          )}
        >
          {icon}
        </span>
        <div className="min-w-0 pt-1">
          <h3 className="text-lg font-bold tracking-tight sm:text-xl">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      <Link
        to={to}
        state={state}
        className="mt-auto inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-[0_12px_28px_-16px_rgba(95,228,143,0.9)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_16px_32px_-14px_rgba(95,228,143,0.75)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0"
      >
        {isShipper ? 'ابدأ كشاحن' : 'ابدأ كسائق'}
        <svg
          viewBox="0 0 20 20"
          className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M11.5 5 6.5 10l5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-1.5 gap-1 px-3">
        {segments.map((filled, index) => (
          <span
            key={index}
            className={cn(
              'flex-1 rounded-full transition-colors duration-300',
              filled
                ? 'bg-gradient-to-l from-primary to-primary/60'
                : 'bg-border-muted/40 group-hover:bg-border-muted/60',
            )}
          />
        ))}
      </div>
    </GlassPanel>
  )
}
