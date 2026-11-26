import { describe, expect, it } from 'vitest';
import { listMockJobCardSummaries } from '../../mocks/data';
import { computeStageCounts, filterJobCards } from '../search';
import { getNextStage, isValidStageTransition } from '../stageTransitions';

describe('search, stage counts, and stage transitions', () => {
  it('computes accurate counts across all 6 stages for the 12 mock job cards', () => {
    const cards = listMockJobCardSummaries();
    const counts = computeStageCounts(cards);

    expect(counts.all).toBe(12);
    expect(counts.byStage).toEqual({
      CHECKED_IN: 2,
      INSPECTION: 2,
      AWAITING_APPROVAL: 2,
      IN_REPAIR: 2,
      QUALITY_CHECK: 2,
      READY_FOR_DELIVERY: 2,
    });
  });

  it('filters by Arabic customer name, Arabic/English plate number, and job number', () => {
    const cards = listMockJobCardSummaries();

    // Arabic customer name (with Alef normalization)
    const byArabicName = filterJobCards(cards, 'all', 'ساره');
    expect(byArabicName.map((c) => c.id)).toEqual(['jc-102']);

    // Arabic plate number
    const byArabicPlate = filterJobCards(cards, 'all', 'ر ي ض 4821');
    expect(byArabicPlate.map((c) => c.id)).toEqual(['jc-101']);

    // English plate number (case-insensitive)
    const byEnglishPlate = filterJobCards(cards, 'all', 'ryd 4821');
    expect(byEnglishPlate.map((c) => c.id)).toEqual(['jc-101']);

    // Job number
    const byJobNumber = filterJobCards(cards, 'all', 'jc-2026-0112');
    expect(byJobNumber.map((c) => c.id)).toEqual(['jc-112']);
  });

  it('validates sequential forward stage transitions only', () => {
    expect(getNextStage('CHECKED_IN')).toBe('INSPECTION');
    expect(getNextStage('INSPECTION')).toBe('AWAITING_APPROVAL');
    expect(getNextStage('AWAITING_APPROVAL')).toBe('IN_REPAIR');
    expect(getNextStage('IN_REPAIR')).toBe('QUALITY_CHECK');
    expect(getNextStage('QUALITY_CHECK')).toBe('READY_FOR_DELIVERY');
    expect(getNextStage('READY_FOR_DELIVERY')).toBeNull();

    expect(isValidStageTransition('CHECKED_IN', 'INSPECTION')).toBe(true);
    expect(isValidStageTransition('CHECKED_IN', 'IN_REPAIR')).toBe(false);
    expect(isValidStageTransition('IN_REPAIR', 'INSPECTION')).toBe(false);
    expect(isValidStageTransition('READY_FOR_DELIVERY', 'CHECKED_IN')).toBe(false);
  });
});
