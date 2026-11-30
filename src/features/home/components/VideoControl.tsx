type VideoControlProps = {
  playing: boolean
  onToggle: () => void
  visible: boolean
}

export function VideoControl({ playing, onToggle, visible }: VideoControlProps) {
  if (!visible) return null

  const label = playing ? 'إيقاف الفيديو' : 'تشغيل الفيديو'

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onToggle}
      className="absolute bottom-4 end-4 z-30 inline-flex size-11 items-center justify-center rounded-full border border-border/70 bg-surface/85 text-foreground transition-colors hover:bg-surface md:backdrop-blur-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
    >
      {playing ? (
        <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden="true">
          <rect x="5" y="4" width="3.5" height="12" rx="1" />
          <rect x="11.5" y="4" width="3.5" height="12" rx="1" />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden="true">
          <path d="M7 4.8v10.4c0 .8.9 1.3 1.6.9l8-5.2c.6-.4.6-1.4 0-1.8l-8-5.2c-.7-.4-1.6.1-1.6.9Z" />
        </svg>
      )}
    </button>
  )
}
