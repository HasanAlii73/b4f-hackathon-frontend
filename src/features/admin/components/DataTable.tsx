import type { ReactNode } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { cn } from '@/lib/cn'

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
  caption?: string
  loading?: boolean
  emptyTitle?: string
  emptyMessage?: string
  renderCard?: (row: Row) => ReactNode
}

export function DataTable<Row>({
  rows,
  columns,
  getRowKey,
  caption,
  loading = false,
  emptyTitle = 'لا توجد بيانات',
  emptyMessage = 'لا توجد نتائج لعرضها.',
  renderCard,
}: DataTableProps<Row>) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-muted bg-surface">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] border-collapse text-start text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-surface-dark text-xs text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.id} scope="col" className={cn('px-4 py-3 font-bold', column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-muted">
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
                <tr key={getRowKey(row)} className="transition-colors hover:bg-surface-dark/60">
                  {columns.map((column) => (
                    <td key={column.id} className={cn('px-4 py-3', column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        {loading ? (
          <p role="status" className="px-4 py-10 text-center text-sm text-muted">
            جارٍ تحميل البيانات
          </p>
        ) : rows.length === 0 ? (
          <div className="p-4">
            <EmptyState title={emptyTitle} description={emptyMessage} />
          </div>
        ) : (
          <ul className="divide-y divide-border-muted">
            {rows.map((row) => (
              <li key={getRowKey(row)} className="p-4">
                {renderCard ? (
                  renderCard(row)
                ) : (
                  <dl className="grid gap-3">
                    {columns.map((column) => (
                      <div key={column.id} className="grid gap-1">
                        <dt className="text-xs font-semibold text-muted">{column.header}</dt>
                        <dd className="text-sm text-foreground">{column.render(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
