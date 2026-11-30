type IconProps = {
  className?: string
}

export function CrateIcon({ className = 'size-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 9.5 12 5l8 4.5" />
      <path d="M4 9.5V17l8 4.5L20 17V9.5" />
      <path d="M4 9.5 12 14l8-4.5" />
      <path d="M12 14v7.5" />
    </svg>
  )
}

export function TruckIcon({ className = 'size-7' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 7h10v8H3z" />
      <path d="M13 10h4l3 3v2h-7z" />
      <path d="M3 7l2.5-3h5.5L13 7" />
      <circle cx="7.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  )
}
