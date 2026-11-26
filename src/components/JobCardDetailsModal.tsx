import {
  AlertCircle,
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Loader2,
  Phone,
  Receipt,
  RefreshCw,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { calculateJobTotals, calculateLineTotalHalalas, formatSarFromHalalas } from '../domain/money';
import { getNextStage } from '../domain/stageTransitions';
import { useLocale } from '../i18n/LocaleContext';
import { ApiClientError } from '../services/jobCardsApi';
import { JOB_STAGES, type JobCardDetail, type JobStage, type QuoteDecision } from '../types/jobCard';
import {
  CATEGORY_BADGE_CLASSES,
  STAGE_BADGE_CLASSES,
  STAGE_DOT_CLASSES,
} from './stageStyles';

export type ModalActionFeedback =
  | { type: 'advance'; stage: JobStage }
  | { type: 'quote'; decision: QuoteDecision };

interface JobCardDetailsModalProps {
  selectedId: string | null;
  jobCard: JobCardDetail | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetryLoad: () => void;
  onClose: () => void;
  onMoveToNextStage: (id: string, nextStage: JobStage) => void;
  isMovingStage: boolean;
  moveStageError: unknown;
  onQuoteDecision: (id: string, decision: QuoteDecision) => void;
  isSubmittingQuoteDecision: boolean;
  pendingQuoteDecision: QuoteDecision | null;
  quoteDecisionError: unknown;
  actionFeedback: ModalActionFeedback | null;
}

const CLOSE_TRANSITION_MS = 160;

function getLocalizedErrorMessage(err: unknown, locale: 'ar' | 'en', fallback: string): string {
  if (err instanceof ApiClientError && err.localizedMessage) {
    return err.localizedMessage[locale];
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export function JobCardDetailsModal({
  selectedId,
  jobCard,
  isLoading,
  isError,
  error,
  onRetryLoad,
  onClose,
  onMoveToNextStage,
  isMovingStage,
  moveStageError,
  onQuoteDecision,
  isSubmittingQuoteDecision,
  pendingQuoteDecision,
  quoteDecisionError,
  actionFeedback,
}: JobCardDetailsModalProps) {
  const { locale, t } = useLocale();
  const [renderedId, setRenderedId] = useState<string | null>(selectedId);
  const [isEntered, setIsEntered] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Keep last loaded card visible during the 160ms close fade-out
  const cachedCardRef = useRef<JobCardDetail | undefined>(undefined);
  if (jobCard && jobCard.id === selectedId) {
    cachedCardRef.current = jobCard;
  } else if (renderedId === null) {
    cachedCardRef.current = undefined;
  }
  const activeJobCard = jobCard ?? (selectedId === null ? cachedCardRef.current : undefined);

  const isOpen = selectedId !== null;

  // Handle smooth open/close transition lifecycle
  useEffect(() => {
    if (selectedId !== null) {
      setRenderedId(selectedId);
      const rafId = window.requestAnimationFrame(() => {
        setIsEntered(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    setIsEntered(false);
    const timer = window.setTimeout(() => {
      setRenderedId(null);
    }, CLOSE_TRANSITION_MS);

    return () => window.clearTimeout(timer);
  }, [selectedId]);

  // Prevent background scrolling while modal is open
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Manage focus entry/restoration, Escape key, and Tab focus trap
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) {
          return;
        }

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  if (renderedId === null) {
    return null;
  }

  return (
    <div
      data-testid="job-card-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/50 p-2 backdrop-blur-sm transition-opacity duration-200 sm:p-4 md:p-6 ${
        isEntered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-card-modal-title"
        data-testid="job-card-details-modal"
        className={`flex max-h-[95vh] w-full max-w-[96vw] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl transition-all duration-200 sm:max-h-[90vh] sm:w-[90vw] lg:w-[86vw] lg:max-w-5xl ${
          isEntered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.98] opacity-0'
        }`}
      >
        {/* Modal Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.details.title}</p>
              <h2
                id="job-card-modal-title"
                className="font-mono text-base font-bold tracking-wide text-brand-navy sm:text-lg"
              >
                {activeJobCard ? activeJobCard.jobNumber : renderedId}
              </h2>
            </div>

            {activeJobCard && (
              <>
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
                  {activeJobCard.vehicle.plateNumber[locale]}
                </span>

                <span
                  data-testid="details-current-stage"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${STAGE_BADGE_CLASSES[activeJobCard.stage]}`}
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${STAGE_DOT_CLASSES[activeJobCard.stage]}`}
                    aria-hidden="true"
                  />
                  <span>{t.stages[activeJobCard.stage]}</span>
                </span>
              </>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.details.closePanel}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-blue" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-600">{t.details.loadingDetails}</p>
            </div>
          )}

          {isError && !isLoading && (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50 p-5 text-red-900"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{t.details.errorLoadingDetails}</p>
                  <p className="mt-1 text-xs text-red-700">
                    {getLocalizedErrorMessage(error, locale, t.details.errorLoadingDetails)}
                  </p>
                  <button
                    type="button"
                    onClick={onRetryLoad}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.details.retry}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeJobCard && !isLoading && !isError && <ModalSections jobCard={activeJobCard} />}
        </div>

        {/* Modal Footer Actions */}
        {activeJobCard && !isLoading && !isError && (
          <ModalFooter
            jobCard={activeJobCard}
            onMoveToNextStage={onMoveToNextStage}
            isMovingStage={isMovingStage}
            moveStageError={moveStageError}
            onQuoteDecision={onQuoteDecision}
            isSubmittingQuoteDecision={isSubmittingQuoteDecision}
            pendingQuoteDecision={pendingQuoteDecision}
            quoteDecisionError={quoteDecisionError}
            actionFeedback={actionFeedback}
          />
        )}
      </div>
    </div>
  );
}

function ModalSections({ jobCard }: { jobCard: JobCardDetail }) {
  const { locale, t } = useLocale();
  const totals = calculateJobTotals(jobCard.serviceLines);
  const currentStageIndex = JOB_STAGES.indexOf(jobCard.stage);

  return (
    <div className="space-y-5">
      {/* Section A: Customer & Vehicle Information */}
      <section
        aria-labelledby="modal-section-customer-vehicle"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5"
      >
        <h3
          id="modal-section-customer-vehicle"
          className="text-sm font-bold text-brand-navy"
        >
          {t.details.customerVehicleSection}
        </h3>

        <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <User className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              <span>{t.details.customerInfo}</span>
            </span>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {jobCard.customerName[locale]}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-600" dir="ltr">
              <Phone className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{jobCard.customerPhone}</span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Car className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              <span>{t.details.vehicleInfo}</span>
            </span>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {jobCard.vehicle.make[locale]} {jobCard.vehicle.model[locale]} {jobCard.vehicle.year}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-xs font-medium text-slate-500">{t.card.plateNumber}</span>
            <p className="mt-1.5 text-sm font-bold text-brand-navy">
              {jobCard.vehicle.plateNumber[locale]}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Wrench className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>{t.details.assignedTechnician}</span>
            </span>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {jobCard.technicianName[locale]}
            </p>
          </div>
        </div>

        {jobCard.notes && (
          <div className="mt-3.5 rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-700">
            <span className="font-semibold text-slate-600">{t.details.notes}: </span>
            <span>{jobCard.notes[locale]}</span>
          </div>
        )}
      </section>

      {/* Section B: Repair Progress (6-stage horizontal stepper) */}
      <section
        aria-labelledby="modal-section-progress"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="modal-section-progress" className="text-sm font-bold text-brand-navy">
            {t.details.repairProgressSection}
          </h3>
          <span className="text-xs text-slate-500">{t.stageDescriptions[jobCard.stage]}</span>
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <ol
            data-testid="details-stage-stepper"
            className="grid min-w-[640px] grid-cols-6 gap-2.5"
          >
            {JOB_STAGES.map((stage, index) => {
              const isCompleted = index < currentStageIndex;
              const isCurrent = index === currentStageIndex;
              const isReached = isCompleted || isCurrent;

              return (
                <li
                  key={stage}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex flex-col gap-2 rounded-xl border p-2.5 transition-colors ${
                    isCurrent
                      ? `${STAGE_BADGE_CLASSES[stage]} shadow-sm`
                      : isCompleted
                        ? 'border-slate-200 bg-slate-50/80'
                        : 'border-slate-100 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        isReached ? STAGE_DOT_CLASSES[stage] : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </span>

                    <div
                      className={`h-1.5 flex-1 rounded-full ${
                        isReached ? STAGE_DOT_CLASSES[stage] : 'bg-slate-200'
                      } ${isCompleted ? 'opacity-70' : ''}`}
                      aria-hidden="true"
                    />
                  </div>

                  <span
                    className={`text-xs leading-snug ${
                      isCurrent
                        ? 'font-bold'
                        : isCompleted
                          ? 'font-semibold text-slate-700'
                          : 'font-medium text-slate-400'
                    }`}
                  >
                    {t.stages[stage]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Section C: Services & Spare Parts Table */}
      <section
        aria-labelledby="modal-section-services"
        className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <h3 id="modal-section-services" className="text-sm font-bold text-brand-navy">
            {t.details.servicesAndPartsSection}
          </h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
            {jobCard.serviceLines.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table
            data-testid="modal-services-table"
            className="w-full min-w-[540px] border-collapse text-start text-sm"
          >
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
                <th scope="col" className="px-4 py-3 text-start sm:px-5">
                  {t.details.lineItem}
                </th>
                <th scope="col" className="px-3 py-3 text-start">
                  {t.details.lineCategory}
                </th>
                <th scope="col" className="px-3 py-3 text-center">
                  {t.details.lineQty}
                </th>
                <th scope="col" className="px-3 py-3 text-end">
                  {t.details.lineUnitPrice}
                </th>
                <th scope="col" className="px-4 py-3 text-end sm:px-5">
                  {t.details.lineTotal}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobCard.serviceLines.map((line) => {
                const lineTotal = calculateLineTotalHalalas(line);
                return (
                  <tr key={line.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900 sm:px-5">
                      {line.name[locale]}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[line.category]}`}
                      >
                        {t.categories[line.category]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-center text-slate-700 tabular-nums">
                      {line.quantity}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-end text-slate-700 tabular-nums">
                      {formatSarFromHalalas(line.unitPriceHalalas, locale)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-end font-semibold text-brand-navy tabular-nums sm:px-5">
                      {formatSarFromHalalas(lineTotal, locale)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section D: Financial Summary */}
      <section
        aria-labelledby="modal-section-financial"
        className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5"
      >
        <h3
          id="modal-section-financial"
          className="flex items-center gap-2 text-sm font-bold text-brand-navy"
        >
          <Receipt className="h-4 w-4 text-brand-blue" aria-hidden="true" />
          <span>{t.details.financialSummarySection}</span>
        </h3>

        {/* Quotation Decision Status Banner (shown when quote was rejected) */}
        {jobCard.quoteDecision === 'reject' && (
          <div
            data-testid="modal-quote-status"
            className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-900"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <div>
                <span className="font-bold">{t.details.quoteStatusLabel}: </span>
                <span>{t.details.quoteStatusRejected}</span>
              </div>
            </div>
            {jobCard.quoteDecisionAt && (
              <span className="text-[11px] text-slate-500 tabular-nums">
                {new Date(jobCard.quoteDecisionAt).toLocaleTimeString(locale === 'ar' ? 'ar-SA' : 'en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
        )}

        <dl className="mt-3.5 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2 text-slate-600">
            <dt>{t.details.subtotal}</dt>
            <dd data-testid="details-subtotal" className="font-medium text-slate-900 tabular-nums">
              {formatSarFromHalalas(totals.subtotalHalalas, locale)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 text-slate-600">
            <dt>{t.details.vat}</dt>
            <dd data-testid="details-vat" className="font-medium text-slate-900 tabular-nums">
              {formatSarFromHalalas(totals.vatHalalas, locale)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3.5 py-3 text-base font-bold text-brand-navy">
            <dt>{t.details.grandTotal}</dt>
            <dd data-testid="details-total" className="text-lg font-bold text-brand-blue tabular-nums">
              {formatSarFromHalalas(totals.totalHalalas, locale)}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

interface ModalFooterProps {
  jobCard: JobCardDetail;
  onMoveToNextStage: (id: string, nextStage: JobStage) => void;
  isMovingStage: boolean;
  moveStageError: unknown;
  onQuoteDecision: (id: string, decision: QuoteDecision) => void;
  isSubmittingQuoteDecision: boolean;
  pendingQuoteDecision: QuoteDecision | null;
  quoteDecisionError: unknown;
  actionFeedback: ModalActionFeedback | null;
}

function ModalFooter({
  jobCard,
  onMoveToNextStage,
  isMovingStage,
  moveStageError,
  onQuoteDecision,
  isSubmittingQuoteDecision,
  pendingQuoteDecision,
  quoteDecisionError,
  actionFeedback,
}: ModalFooterProps) {
  const { locale, t } = useLocale();
  const nextStage = getNextStage(jobCard.stage);
  const isAwaitingApproval = jobCard.stage === 'AWAITING_APPROVAL';
  const activeError = quoteDecisionError ?? moveStageError;
  const fallbackError = quoteDecisionError ? t.details.quoteDecisionError : t.details.stageMoveError;

  return (
    <footer className="shrink-0 space-y-3 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
      {actionFeedback && !activeError && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          {actionFeedback.type === 'advance' ? (
            <span>
              {t.details.stageMoveSuccess}{' '}
              <strong className="font-bold">{t.stages[actionFeedback.stage]}</strong>
            </span>
          ) : (
            <span>
              {actionFeedback.decision === 'approve'
                ? t.details.quoteApprovedSuccess
                : t.details.quoteRejectedSuccess}
            </span>
          )}
        </div>
      )}

      {Boolean(activeError) && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{getLocalizedErrorMessage(activeError, locale, fallbackError)}</span>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
        {isAwaitingApproval ? (
          <>
            <button
              type="button"
              disabled={isSubmittingQuoteDecision}
              onClick={() => onQuoteDecision(jobCard.id, 'reject')}
              data-testid="reject-quote-button"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 sm:w-auto"
            >
              {isSubmittingQuoteDecision && pendingQuoteDecision === 'reject' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.details.submittingDecision}</span>
                </>
              ) : (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{t.details.rejectQuote}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isSubmittingQuoteDecision}
              onClick={() => onQuoteDecision(jobCard.id, 'approve')}
              data-testid="approve-quote-button"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 sm:w-auto"
            >
              {isSubmittingQuoteDecision && pendingQuoteDecision === 'approve' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.details.submittingDecision}</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t.details.approveQuote}</span>
                </>
              )}
            </button>
          </>
        ) : nextStage ? (
          <button
            type="button"
            disabled={isMovingStage}
            onClick={() => onMoveToNextStage(jobCard.id, nextStage)}
            data-testid="move-to-next-stage-button"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 sm:w-auto"
          >
            {isMovingStage ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{t.details.movingStage}</span>
              </>
            ) : (
              <>
                <span>
                  {t.details.moveToNextStage}: {t.stages[nextStage]}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </>
            )}
          </button>
        ) : (
          <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 sm:w-auto">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{t.details.terminalStageReached}</span>
          </div>
        )}
      </div>
    </footer>
  );
}
