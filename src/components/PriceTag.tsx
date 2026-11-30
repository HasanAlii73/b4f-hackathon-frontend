import { cn } from '@/lib/cn'
import { formatSyp } from '@/lib/format'

type PriceTagProps = {
  /** amount in Syrian pounds (SYP), already computed by the backend */
  amount: number
  size?: 'sm' | 'md'
  className?: string
}

export function PriceTag({ amount, size = 'md', className }: PriceTagProps) {
  return (
    <span
      className={cn(
        'font-bold tabular-nums text-primary',
        size === 'sm' ? 'text-sm' : 'text-lg',
        className,
      )}
    >
      {formatSyp(amount)}
    </span>
  )
}
