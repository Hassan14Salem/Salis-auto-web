import { RefreshCw, Search, X } from 'lucide-react';
import type { StageCounts } from '../domain/search';
import { useLocale } from '../i18n/LocaleContext';
import { JOB_STAGES, type StageFilter } from '../types/jobCard';
import {
  STAGE_DOT_CLASSES,
  STAGE_FILTER_ACTIVE_CLASSES,
  STAGE_FILTER_COUNT_ACTIVE_CLASSES,
} from './stageStyles';

interface BoardToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  stageFilter: StageFilter;
  onStageFilterChange: (stage: StageFilter) => void;
  stageCounts: StageCounts;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function BoardToolbar({
  searchQuery,
  onSearchChange,
  stageFilter,
  onStageFilterChange,
  stageCounts,
  onRefresh,
  isRefreshing,
}: BoardToolbarProps) {
  const { t } = useLocale();

  return (
    <section
      aria-label={t.boardTitle}
      className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-col gap-4">
        {/* Title & Search Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-navy">{t.boardTitle}</h1>
            <p className="mt-0.5 text-sm text-slate-500">{t.boardDescription}</p>
          </div>

          <div className="flex items-center gap-2 w-full md:max-w-md">
            <div className="relative flex-1">
              <label htmlFor="job-card-search" className="sr-only">
                {t.searchLabel}
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="job-card-search"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={t.searchPlaceholder}
                className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-slate-50/80 ps-10 pe-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={t.clearSearch}
                  className="absolute top-1/2 end-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                title={t.details.refreshBoard}
                aria-label={t.details.refreshBoard}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50/80 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-brand-blue' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Stage Filter Tabs */}
        <div
          role="group"
          aria-label={t.boardTitle}
          className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5"
        >
          <button
            type="button"
            onClick={() => onStageFilterChange('all')}
            aria-pressed={stageFilter === 'all'}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
              stageFilter === 'all'
                ? 'border-brand-navy bg-brand-navy text-white shadow-sm'
                : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >
            <span>{t.allStages}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                stageFilter === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200/80 text-slate-700'
              }`}
            >
              {stageCounts.all}
            </span>
          </button>

          {JOB_STAGES.map((stage) => {
            const isActive = stageFilter === stage;
            const count = stageCounts.byStage[stage];

            return (
              <button
                key={stage}
                type="button"
                onClick={() => onStageFilterChange(stage)}
                aria-pressed={isActive}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                  isActive
                    ? `${STAGE_FILTER_ACTIVE_CLASSES[stage]} shadow-sm`
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${STAGE_DOT_CLASSES[stage]}`}
                  aria-hidden="true"
                />
                <span>{t.stages[stage]}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    isActive
                      ? STAGE_FILTER_COUNT_ACTIVE_CLASSES[stage]
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
