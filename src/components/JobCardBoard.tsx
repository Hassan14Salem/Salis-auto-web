import { AlertCircle, ClipboardX, RefreshCw, SearchX } from 'lucide-react';
import { useCallback, useState } from 'react';
import { DEFAULT_PAGE_SIZE, paginateItems, type PageSize } from '../domain/pagination';
import { computeStageCounts, filterJobCards } from '../domain/search';
import { useLocale } from '../i18n/LocaleContext';
import {
  useAdvanceJobCardStageMutation,
  useJobCardDetailQuery,
  useJobCardsQuery,
  useQuoteDecisionMutation,
} from '../queries/useJobCards';
import type { JobStage, QuoteDecision, StageFilter } from '../types/jobCard';
import { BoardToolbar } from './BoardToolbar';
import { Header } from './Header';
import { JobCardDetailsModal, type ModalActionFeedback } from './JobCardDetailsModal';
import { JobCardsTable } from './JobCardsTable';

export function JobCardBoard() {
  const { t } = useLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);
  const [selectedJobCardId, setSelectedJobCardId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<ModalActionFeedback | null>(null);

  const jobCardsQuery = useJobCardsQuery();
  const detailQuery = useJobCardDetailQuery(selectedJobCardId);
  const advanceStageMutation = useAdvanceJobCardStageMutation();
  const quoteDecisionMutation = useQuoteDecisionMutation();

  const allCards = jobCardsQuery.data ?? [];
  const stageCounts = computeStageCounts(allCards);
  const filteredCards = filterJobCards(allCards, stageFilter, searchQuery);
  const pagination = paginateItems(filteredCards, currentPage, pageSize);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleStageFilterChange = (stage: StageFilter) => {
    setStageFilter(stage);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (nextSize: PageSize) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  const resetMutations = useCallback(() => {
    advanceStageMutation.reset();
    quoteDecisionMutation.reset();
  }, [advanceStageMutation.reset, quoteDecisionMutation.reset]);

  const handleSelectCard = (id: string) => {
    setSelectedJobCardId(id);
    setActionFeedback(null);
    resetMutations();
  };

  const handleCloseDetails = useCallback(() => {
    setSelectedJobCardId(null);
    setActionFeedback(null);
    resetMutations();
  }, [resetMutations]);

  const handleMoveStage = (id: string, nextStage: JobStage) => {
    setActionFeedback(null);
    quoteDecisionMutation.reset();
    advanceStageMutation.mutate(
      { id, nextStage },
      {
        onSuccess: (updated) => {
          setActionFeedback({ type: 'advance', stage: updated.stage });
        },
      },
    );
  };

  const handleQuoteDecision = (id: string, decision: QuoteDecision) => {
    setActionFeedback(null);
    advanceStageMutation.reset();
    quoteDecisionMutation.mutate(
      { id, decision },
      {
        onSuccess: () => {
          setActionFeedback({ type: 'quote', decision });
        },
      },
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStageFilter('all');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 md:px-6">
        <BoardToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          stageFilter={stageFilter}
          onStageFilterChange={handleStageFilterChange}
          stageCounts={stageCounts}
          onRefresh={() => jobCardsQuery.refetch()}
          isRefreshing={jobCardsQuery.isRefetching}
        />

        {/* Full-width Job-Cards Table */}
        <section aria-label={t.boardTitle} className="min-w-0">
          {jobCardsQuery.isLoading && (
            <div
              role="status"
              aria-label={t.states.loadingBoard}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <span className="sr-only">{t.states.loadingBoard}</span>
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3.5">
                <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5].map((skeletonId) => (
                  <div
                    key={skeletonId}
                    className="grid grid-cols-4 gap-4 px-4 py-4 animate-pulse"
                  >
                    <div className="h-4 w-24 rounded bg-slate-200" />
                    <div className="h-4 w-28 rounded bg-slate-200" />
                    <div className="h-4 w-32 rounded bg-slate-100" />
                    <div className="h-4 w-20 justify-self-end rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {jobCardsQuery.isError && !jobCardsQuery.isLoading && (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm"
            >
              <AlertCircle className="h-10 w-10 text-red-600" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-slate-900">
                {t.states.errorBoardTitle}
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-600">
                {t.states.errorBoardDescription}
              </p>
              <button
                type="button"
                onClick={() => {
                  void jobCardsQuery.refetch();
                }}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{t.states.retry}</span>
              </button>
            </div>
          )}

          {!jobCardsQuery.isLoading && !jobCardsQuery.isError && allCards.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <ClipboardX className="h-10 w-10 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-brand-navy">
                {t.states.emptyBoardTitle}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-600">
                {t.states.emptyBoardDescription}
              </p>
            </div>
          )}

          {!jobCardsQuery.isLoading &&
            !jobCardsQuery.isError &&
            allCards.length > 0 &&
            filteredCards.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <SearchX className="h-10 w-10 text-slate-400" aria-hidden="true" />
                <h2 className="mt-3 text-base font-bold text-brand-navy">
                  {t.states.emptyFilteredTitle}
                </h2>
                <p className="mt-1 max-w-sm text-sm text-slate-600">
                  {t.states.emptyFilteredDescription}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  {t.states.resetFilters}
                </button>
              </div>
            )}

          {!jobCardsQuery.isLoading && !jobCardsQuery.isError && filteredCards.length > 0 && (
            <JobCardsTable
              cards={pagination.items}
              selectedId={selectedJobCardId}
              onSelect={handleSelectCard}
              pagination={{
                currentPage: pagination.currentPage,
                totalPages: pagination.totalPages,
                pageSize,
                totalItems: pagination.totalItems,
                startItem: pagination.startItem,
                endItem: pagination.endItem,
                onPageChange: setCurrentPage,
                onPageSizeChange: handlePageSizeChange,
              }}
            />
          )}
        </section>
      </main>

      <JobCardDetailsModal
        selectedId={selectedJobCardId}
        jobCard={detailQuery.data}
        isLoading={detailQuery.isLoading}
        isError={detailQuery.isError}
        error={detailQuery.error}
        onRetryLoad={() => {
          void detailQuery.refetch();
        }}
        onClose={handleCloseDetails}
        onMoveToNextStage={handleMoveStage}
        isMovingStage={advanceStageMutation.isPending}
        moveStageError={advanceStageMutation.error}
        onQuoteDecision={handleQuoteDecision}
        isSubmittingQuoteDecision={quoteDecisionMutation.isPending}
        pendingQuoteDecision={
          quoteDecisionMutation.isPending ? quoteDecisionMutation.variables?.decision ?? null : null
        }
        quoteDecisionError={quoteDecisionMutation.error}
        actionFeedback={actionFeedback}
      />
    </div>
  );
}
