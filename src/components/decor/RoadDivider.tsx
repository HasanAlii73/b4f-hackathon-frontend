import { cn } from '@/lib/cn'

type RoadDividerProps = {
  className?: string
}

export function RoadDivider({ className }: RoadDividerProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 16"
      preserveAspectRatio="none"
      className={cn('block h-4 w-full text-border-muted opacity-70', className)}
    >
      <path
        d="M0 8h1200"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="18 14"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
