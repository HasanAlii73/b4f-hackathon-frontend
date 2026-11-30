import { useEffect, useId, useRef, useState } from 'react'

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'بحث…',
  label = 'بحث',
  className,
}: SearchInputProps) {
  const id = useId()
  const [text, setText] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  if (syncedValue !== value) {
    setSyncedValue(value)
    setText(value)
  }

  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onChangeRef.current(text)
    }, 300)
    return () => window.clearTimeout(timeout)
  }, [text])

  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-border bg-surface-dark ps-3 pe-10 text-start text-foreground placeholder:text-muted transition-colors focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        />
        {text && (
          <button
            type="button"
            aria-label="مسح البحث"
            onClick={() => {
              setText('')
              onChangeRef.current('')
            }}
            className="absolute end-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
