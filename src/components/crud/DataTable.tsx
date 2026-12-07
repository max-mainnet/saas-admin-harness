import type { ReactNode } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import type { PaginationMeta, SortOrder } from '@/contracts/common';
import { useI18n } from '@/i18n/I18nProvider';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortKey?: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: string }> {
  columns: DataTableColumn<T>[];
  data: T[];
  meta?: PaginationMeta;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  sortBy?: string;
  sortOrder?: SortOrder;
  onSortChange?: (sortKey: string) => void;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  meta,
  isLoading = false,
  error = null,
  onRetry,
  sortBy,
  sortOrder,
  onSortChange,
  onPageChange,
  emptyTitle,
  emptyDescription,
}: DataTableProps<T>) {
  const { t } = useI18n();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              {columns.map((column) => {
                const isSorted = Boolean(column.sortKey && sortBy === column.sortKey);
                const alignClass =
                  column.align === 'right' ? 'text-right' : 'text-left';

                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase ${alignClass}`}
                  >
                    {column.sortKey && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(column.sortKey!)}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        <span>{column.header}</span>
                        {isSorted ? (
                          sortOrder === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-slate-900" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-slate-900" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-300" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} className="animate-pulse">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3.5">
                      <div className="h-4 w-3/4 rounded bg-slate-100" />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <AlertCircle className="h-8 w-8 text-rose-500" />
                    <p className="font-medium text-slate-900">
                      {t('common.failedToLoad')}
                    </p>
                    <p className="text-sm text-slate-500">{error.message}</p>
                    {onRetry && (
                      <button
                        type="button"
                        onClick={onRetry}
                        className="mt-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {t('common.retry')}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-1.5">
                    <Inbox className="h-8 w-8 text-slate-300" />
                    <p className="font-medium text-slate-800">
                      {emptyTitle ?? t('common.noRecords')}
                    </p>
                    <p className="text-sm text-slate-500">
                      {emptyDescription ?? t('common.noRecordsDesc')}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-3.5 whitespace-nowrap text-slate-700 ${
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-600">
          <div>
            {t('common.pagination', {
              page: meta.page,
              totalPages: meta.totalPages,
              total: meta.total,
            })}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={meta.page <= 1 || !onPageChange}
              onClick={() => onPageChange?.(meta.page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {t('common.prev')}
            </button>
            <button
              type="button"
              disabled={meta.page >= meta.totalPages || !onPageChange}
              onClick={() => onPageChange?.(meta.page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {t('common.next')}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
