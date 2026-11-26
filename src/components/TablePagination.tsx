import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE_OPTIONS, type PageSize } from '../domain/pagination';
import { useLocale } from '../i18n/LocaleContext';

export interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: PageSize;
  totalItems: number;
  startItem: number;
  endItem: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSize) => void;
}

function isPageSize(value: number): value is PageSize {
  return (PAGE_SIZE_OPTIONS as ReadonlyArray<number>).includes(value);
}

export function TablePagination({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  startItem,
  endItem,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const { t } = useLocale();
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label={t.pagination.navigationLabel}
      data-testid="table-pagination"
      className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      {/* Range summary & page size selector */}
      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
        <span
          data-testid="pagination-summary"
          className="font-medium text-slate-600 tabular-nums"
        >
          {t.pagination.showingRange(startItem, endItem, totalItems)}
        </span>

        <label className="inline-flex items-center gap-2 text-slate-600">
          <span className="text-xs font-medium">{t.pagination.pageSizeLabel}</span>
          <select
            aria-label={t.pagination.pageSizeLabel}
            data-testid="pagination-page-size"
            value={pageSize}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              if (isPageSize(parsed)) {
                onPageSizeChange(parsed);
              }
            }}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-navy shadow-sm tabular-nums focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Previous / Page Numbers / Next */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          data-testid="pagination-prev"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.pagination.previous}</span>
        </button>

        {pageNumbers.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={t.pagination.pageNumberAria(page)}
              data-testid={`pagination-page-${page}`}
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                isCurrent
                  ? 'border-brand-blue bg-brand-blue text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          data-testid="pagination-next"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          <span>{t.pagination.next}</span>
          <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
