import { Card } from '@/components/Card'

type StatCardProps = {
  label: string
  value: string | null
  hint?: string
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className="card-hover relative overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="absolute end-4 top-4 size-2 rounded-full bg-primary/70 ring-4 ring-primary/10"
      />
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-foreground" aria-live="polite">
        {value ?? '—'}
      </p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Card>
  )
}
