import { Link } from 'react-router'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'

export function BrandLink({ className }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className ?? ''}`}>
      <img src={kaskalMarkGreen} alt="" className="size-8 shrink-0" />
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold">{APP_NAME}</span>
        <span className="hidden text-xs text-muted sm:block">{APP_TAGLINE}</span>
      </span>
    </Link>
  )
}
