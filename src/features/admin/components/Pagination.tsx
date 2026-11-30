import { Button } from '@/components/Button'
import { AdminSelect } from './AdminSelect'

const PAGE_SIZE_OPTIONS = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
]

type PaginationProps = {
  page: number
  limit: number
  total: number
  loading?: boolean
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export function Pagination({ page, limit, total, loading = false, onPageChange, onLimitChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(Math.max(1, page), pageCount)

  return (
    <div className="flex flex-col gap-3 border-t border-border-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <AdminSelect
        label="عدد العناصر"
        value={String(limit)}
        onChange={(value) => onLimitChange(Number(value))}
        options={PAGE_SIZE_OPTIONS}
        className="w-28"
      />
      <div className="flex items-center gap-3">
        <p aria-live="polite" className="text-xs text-muted">
          الصفحة {safePage} من {pageCount}
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={loading || safePage <= 1} onClick={() => onPageChange(safePage - 1)}>
            السابقة
          </Button>
          <Button size="sm" variant="secondary" disabled={loading || safePage >= pageCount} onClick={() => onPageChange(safePage + 1)}>
            التالية
          </Button>
        </div>
      </div>
    </div>
  )
}
