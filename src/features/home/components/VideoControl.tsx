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
      className="animate-fade-in absolute bottom-5 end-5 z-30 inline-flex size-11 items-center justify-center rounded-full border border-border/60 bg-surface/80 text-foreground shadow-card backdrop-blur-md transition-[background-color,transform,box-shadow] duration-200 hover:scale-105 hover:bg-surface hover:shadow-card-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary active:scale-95"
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
