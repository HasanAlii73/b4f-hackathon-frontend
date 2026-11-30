export function PageLoader() {
  return (
    <div className="animate-fade-in flex min-h-svh flex-col items-center justify-center gap-4 text-muted">
      <span className="relative flex size-16 items-center justify-center rounded-2xl border border-border/50 bg-surface/60 shadow-card">
        <svg
          className="size-7 animate-spin text-primary"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            className="opacity-20"
          />
          <path
            d="M22 12a10 10 0 0 0-10-10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span role="status" className="text-sm font-semibold">
        جارٍ التحميل...
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 8"
        className="h-2 w-40 text-border-muted opacity-70"
        fill="none"
      >
        <path
          d="M0 4h180"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="12 10"
        />
      </svg>
    </div>
  )
}
