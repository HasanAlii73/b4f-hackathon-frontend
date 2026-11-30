import { useId } from 'react'
import { cn } from '@/lib/cn'

type AdminSelectOption = {
  value: string
  label: string
}

type AdminSelectProps = {
  label: string
  value: string
  onChange: (value: string) => void
  options: AdminSelectOption[]
  className?: string
}

export function AdminSelect({ label, value, onChange, options, className }: AdminSelectProps) {
  const id = useId()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-lg border border-border bg-surface-dark px-3 text-start text-foreground transition-colors focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
