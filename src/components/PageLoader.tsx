export function PageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center gap-3 text-muted">
      <svg
        className="size-6 animate-spin text-primary"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
          className="opacity-25"
        />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <span role="status">جارٍ التحميل...</span>
    </div>
  )
}
