import { Card } from '@/components/Card'

type StatCardProps = {
  label: string
  value: string | null
  hint?: string
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card>
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold" aria-live="polite">
        {value ?? '—'}
      </p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Card>
  )
}
