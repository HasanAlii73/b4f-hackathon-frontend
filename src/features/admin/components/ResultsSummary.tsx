import { cn } from '@/lib/cn'

type ResultsSummaryProps = {
  total: number
  page: number
  limit: number
  loading?: boolean
  className?: string
}

export function ResultsSummary({ total, page, limit, loading = false, className }: ResultsSummaryProps) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = Math.min(total, page * limit)
  return (
    <p aria-live="polite" className={cn('text-sm text-muted', className)}>
      {loading ? 'جارٍ تحميل النتائج…' : total === 0 ? 'لا توجد نتائج' : `عرض ${start}–${end} من ${total}`}
    </p>
  )
}
