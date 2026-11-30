type IconProps = {
  className?: string
}

function svgProps(className: string) {
  return {
    viewBox: '0 0 24 24',
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
  }
}

export function PublishIcon({ className = 'size-6' }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5V7h6V4.5" />
      <path d="M12 10v5M9.5 12.5h5" />
    </svg>
  )
}

export function MatchIcon({ className = 'size-6' }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <path d="M8.5 12h7" strokeDasharray="2 2.5" />
      <path d="M14.5 9.5 17 12l-2.5 2.5" />
    </svg>
  )
}

export function ChatIcon({ className = 'size-6' }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-5 4z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" strokeWidth="2.4" />
    </svg>
  )
}

export function CodeIcon({ className = 'size-6' }: IconProps) {
  return (
    <svg {...svgProps(className)}>
      <path d="M4 4h7l9 9-7 7-9-9V4z" />
      <circle cx="8.5" cy="8.5" r="1.6" />
    </svg>
  )
}
