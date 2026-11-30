import { Link } from 'react-router'
import { APP_NAME } from '@/lib/constants'

export function BrandLink({ className }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className ?? ''}`}>
      <img src="/favicon.svg" alt="" className="size-8 shrink-0" />
      <span className="text-lg font-bold">{APP_NAME}</span>
    </Link>
  )
}
