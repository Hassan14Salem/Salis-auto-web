import { formatSarFromHalalas } from '../domain/money';
import { useLocale } from '../i18n/LocaleContext';
import type { JobCardSummary } from '../types/jobCard';
import { STAGE_BADGE_CLASSES, STAGE_DOT_CLASSES } from './stageStyles';
import { TablePagination, type TablePaginationProps } from './TablePagination';

interface JobCardsTableProps {
  cards: ReadonlyArray<JobCardSummary>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  pagination: TablePaginationProps;
}

export function JobCardsTable({ cards, selectedId, onSelect, pagination }: JobCardsTableProps) {
  const { locale, t } = useLocale();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
              <th scope="col" className="whitespace-nowrap px-4 py-3.5 text-start">
                {t.card.jobNumber}
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3.5 text-start">
                {t.card.plateNumber}
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3.5 text-start">
                {t.card.customer}
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3.5 text-start">
                {t.card.vehicle}
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3.5 text-start">
                {t.details.currentStage}
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3.5 text-start">
                {t.card.technician}
              </th>
              <th scope="col" className="whitespace-nowrap px-4 py-3.5 text-end">
                {t.card.total}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {cards.map((card) => {
              const isSelected = selectedId === card.id;

              return (
                <tr
                  key={card.id}
                  data-testid={`job-card-${card.id}`}
                  aria-selected={isSelected}
                  onClick={() => onSelect(card.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 hover:bg-blue-50/90'
                      : 'bg-white hover:bg-slate-50/90'
                  }`}
                >
                  <td
                    className={`whitespace-nowrap border-s-4 px-3.5 py-3.5 align-middle ${
                      isSelected ? 'border-s-brand-blue' : 'border-s-transparent'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelect(card.id);
                      }}
                      className="inline-flex min-h-[36px] items-center rounded font-mono text-xs font-bold tracking-wide text-brand-blue hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
                    >
                      {card.jobNumber}
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-800">
                      {card.vehicle.plateNumber[locale]}
                    </span>
                  </td>

                  <td className="max-w-[190px] px-3 py-3.5 align-middle">
                    <span className="block truncate font-medium text-slate-900">
                      {card.customerName[locale]}
                    </span>
                  </td>

                  <td className="max-w-[180px] px-3 py-3.5 align-middle">
                    <span className="block truncate text-slate-700">
                      {card.vehicle.make[locale]} {card.vehicle.model[locale]} {card.vehicle.year}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 align-middle">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STAGE_BADGE_CLASSES[card.stage]}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${STAGE_DOT_CLASSES[card.stage]}`}
                          aria-hidden="true"
                        />
                        <span>{t.stages[card.stage]}</span>
                      </span>

                      {card.quoteDecision === 'reject' && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                          ✕ {t.details.quoteStatusRejected}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 align-middle text-slate-600">
                    {card.technicianName[locale]}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-end align-middle font-bold text-brand-navy tabular-nums">
                    {formatSarFromHalalas(card.totalHalalas, locale)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <TablePagination {...pagination} />
    </div>
  );
}
