import type { ReactNode } from 'react'
import { Button } from '@/components/Button'
import { EmptyState } from '@/components/EmptyState'

export type DataTableColumn<Row> = {
  id: string
  header: string
  render: (row: Row) => ReactNode
  className?: string
}

type DataTableProps<Row> = {
  rows: readonly Row[]
  columns: readonly DataTableColumn<Row>[]
  getRowKey: (row: Row) => string
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  loading?: boolean
  emptyTitle?: string
  emptyMessage?: string
}

export function DataTable<Row>({
  rows,
  columns,
  getRowKey,
  page,
  pageCount,
  onPageChange,
  loading = false,
  emptyTitle = 'لا توجد بيانات',
  emptyMessage = 'لا توجد نتائج لعرضها.',
}: DataTableProps<Row>) {
  const safePageCount = Math.max(1, pageCount)
  const safePage = Math.min(Math.max(1, page), safePageCount)

  return (
    <div className="overflow-hidden rounded-2xl border border-border-muted/60 bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-start text-sm">
          <thead className="bg-surface-dark/70 text-xs text-muted">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={`px-4 py-3.5 font-bold ${column.className ?? ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-muted/50">
            {loading ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-4 py-10 text-center">
                  <span role="status" className="text-sm text-muted">
                    جارٍ تحميل البيانات
                  </span>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="p-4">
                  <EmptyState title={emptyTitle} description={emptyMessage} />
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="transition-colors duration-150 hover:bg-surface-dark/50"
                >
                  {columns.map((column) => (
                    <td key={column.id} className={`px-4 py-3.5 ${column.className ?? ''}`}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-border-muted/60 bg-surface-dark/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-xs text-muted">
          الصفحة {safePage} من {safePageCount}
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={loading || safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            السابقة
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={loading || safePage >= safePageCount}
            onClick={() => onPageChange(safePage + 1)}
          >
            التالية
          </Button>
        </div>
      </div>
    </div>
  )
}
