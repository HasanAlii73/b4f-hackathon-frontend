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
  return (
    <GlassPanel className="group relative flex h-full flex-col gap-4 overflow-hidden p-6 text-center transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow focus-within:-translate-y-1 focus-within:border-primary/50 motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 start-1/2 size-40 -translate-x-1/2 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className="relative mx-auto flex size-14 items-center justify-center rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/20 to-surface-dark text-primary shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-transform duration-300 group-hover:scale-105"
      >
        {icon}
      </span>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="text-sm leading-relaxed text-muted">{description}</p>
      <Link
        to={to}
        state={state}
        className="mt-auto inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-[0_12px_28px_-16px_rgba(95,228,143,0.9)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-primary/90 hover:shadow-[0_16px_32px_-14px_rgba(95,228,143,0.75)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0"
      >
        ابدأ الآن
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
