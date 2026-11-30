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
    <GlassPanel className="relative flex flex-col gap-3 overflow-hidden p-6 text-center transition-[transform,border-color] duration-200 ease-out motion-reduce:transition-none hover:-translate-y-1 hover:border-primary/60 focus-within:-translate-y-1 focus-within:border-primary/60 motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0">
      <span
        aria-hidden="true"
        className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-border-muted bg-surface-dark text-primary"
      >
        {icon}
      </span>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted">{description}</p>
      <Link
        to={to}
        state={state}
        className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        ابدأ الآن
      </Link>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-1.5 gap-1 px-3">
        {segments.map((filled, index) => (
          <span
            key={index}
            className={cn('flex-1 rounded-full', filled ? 'bg-primary/80' : 'bg-border-muted/50')}
          />
        ))}
      </div>
    </GlassPanel>
  )
}
