import { useId } from 'react'
import { cn } from '@/lib/cn'

type RoadPatternProps = {
  className?: string
}

export function RoadPattern({ className }: RoadPatternProps) {
  const patternId = `road-pattern-${useId().replace(/:/g, '')}`

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full text-border-muted opacity-[0.06]',
        className,
      )}
    >
      <defs>
        <pattern id={patternId} width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0V36M18 0V36" stroke="currentColor" strokeWidth="1" opacity="0.5" />
<<<<<<< HEAD
          <path
            d="M0 18H36"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 8"
            opacity="0.25"
          />
=======
          <path d="M0 18H36" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" opacity="0.25" />
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  )
}
