import { JOB_STAGES, type JobCardSummary, type JobStage, type StageFilter } from '../types/jobCard';

/**
 * Normalizes Arabic and Latin text for forgiving bilingual search
 * (lowercases Latin letters, strips Arabic diacritics, unifies Alef/Teh Marbuta variants, collapses spaces).
 */
export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

export function matchesJobCardQuery(card: JobCardSummary, rawQuery: string): boolean {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) {
    return true;
  }

  const searchableValues = [
    card.jobNumber,
    card.vehicle.plateNumber.ar,
    card.vehicle.plateNumber.en,
    card.customerName.ar,
    card.customerName.en,
  ];

  return searchableValues.some((field) => normalizeSearchText(field).includes(normalizedQuery));
}

export interface StageCounts {
  all: number;
  byStage: Record<JobStage, number>;
}

export function computeStageCounts(cards: ReadonlyArray<JobCardSummary>): StageCounts {
  const byStage: Record<JobStage, number> = {
    CHECKED_IN: 0,
    INSPECTION: 0,
    AWAITING_APPROVAL: 0,
    IN_REPAIR: 0,
    QUALITY_CHECK: 0,
    READY_FOR_DELIVERY: 0,
  };

  for (const card of cards) {
    if (JOB_STAGES.includes(card.stage)) {
      byStage[card.stage] += 1;
    }
  }

  return {
    all: cards.length,
    byStage,
  };
}

export function filterJobCards(
  cards: ReadonlyArray<JobCardSummary>,
  stageFilter: StageFilter,
  searchQuery: string,
): JobCardSummary[] {
  const normalizedQuery = normalizeSearchText(searchQuery);

  return cards.filter((card) => {
    if (stageFilter !== 'all' && card.stage !== stageFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return matchesJobCardQuery(card, normalizedQuery);
  });
}
