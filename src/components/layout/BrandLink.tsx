import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'

export function BrandLink({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        'group flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-95',
        className,
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/30 bg-surface-dark/40 transition-transform duration-300 group-hover:scale-105">
        <img
          src={kaskalMarkGreen}
          alt=""
          className="size-6 drop-shadow-[0_0_12px_rgba(95,228,143,0.35)]"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
        <span className="hidden text-xs text-muted sm:block">{APP_TAGLINE}</span>
      </span>
    </Link>
  )
}
