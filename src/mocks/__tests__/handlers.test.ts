import { describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  advanceJobCardStage,
  fetchJobCardById,
  fetchJobCards,
  submitQuoteDecision,
} from '../../services/jobCardsApi';
import { sampleNormalDelayMs, setStageFailureRateForTest } from '../handlers';

describe('MSW job-cards API handlers', () => {
  it('lists 12 job cards, fetches details for all 12, and advances a valid stage transition via POST /advance', async () => {
    const cards = await fetchJobCards();
    expect(cards.length).toBe(12);

    for (const summary of cards) {
      const cardDetail = await fetchJobCardById(summary.id);
      expect(cardDetail.id).toBe(summary.id);
      expect(cardDetail.jobNumber).toBe(summary.jobNumber);
      expect(cardDetail.stage).toBe(summary.stage);
      expect(cardDetail.serviceLines.length).toBeGreaterThan(0);
    }

    const detail = await fetchJobCardById('jc-101');
    expect(detail.stage).toBe('CHECKED_IN');

    const updated = await advanceJobCardStage('jc-101');
    expect(updated.stage).toBe('INSPECTION');
  });

  it('rejects invalid stage transitions with 422', async () => {
    await expect(advanceJobCardStage('jc-101', 'IN_REPAIR')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 422,
      code: 'INVALID_STAGE_TRANSITION',
    });
  });

  it('handles quote decisions (approve -> IN_REPAIR, reject -> READY_FOR_DELIVERY) and rejects invalid stages', async () => {
    const approved = await submitQuoteDecision('jc-103', 'approve');
    expect(approved.stage).toBe('IN_REPAIR');

    const rejected = await submitQuoteDecision('jc-108', 'reject');
    expect(rejected.stage).toBe('READY_FOR_DELIVERY');

    await expect(submitQuoteDecision('jc-101', 'approve')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 422,
      code: 'INVALID_STAGE_FOR_QUOTE_DECISION',
    });
  });

  it('computes normal mock API delays within 300-800ms', () => {
    const randomSpy = vi.spyOn(Math, 'random');
    try {
      randomSpy.mockReturnValue(0);
      expect(sampleNormalDelayMs()).toBe(300);

      randomSpy.mockReturnValue(0.9999);
      expect(sampleNormalDelayMs()).toBe(800);
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('simulates ~10% random stage-advance failures deterministically when enabled', async () => {
    setStageFailureRateForTest(0.1);
    const randomSpy = vi.spyOn(Math, 'random');

    try {
      // Below 0.1 threshold -> transient server failure
      randomSpy.mockReturnValue(0.05);
      await expect(advanceJobCardStage('jc-101')).rejects.toMatchObject({
        name: 'ApiClientError',
        status: 500,
        code: 'TRANSIENT_STAGE_UPDATE_ERROR',
      });

      // Above 0.1 threshold -> succeeds
      randomSpy.mockReturnValue(0.5);
      const updated = await advanceJobCardStage('jc-101');
      expect(updated.stage).toBe('INSPECTION');
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('returns 404 for unknown job-card ids and 500 for deterministic simulated failures', async () => {
    await expect(fetchJobCardById('non-existent-id')).rejects.toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
    });

    const response = await fetch('/api/job-cards/jc-101/advance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-simulate-error': 'true',
      },
      body: JSON.stringify({}),
    });
    expect(response.status).toBe(500);
    expect(ApiClientError).toBeDefined();
  });

  it('supports stage and q query filtering on GET /api/job-cards', async () => {
    const inspectionRes = await fetch('/api/job-cards?stage=INSPECTION');
    const inspectionData = await inspectionRes.json();
    expect(inspectionData.jobCards.length).toBe(2);
    expect(inspectionData.jobCards.every((c: { stage: string }) => c.stage === 'INSPECTION')).toBe(true);

    const queryRes = await fetch('/api/job-cards?q=JC-2026-0101');
    const queryData = await queryRes.json();
    expect(queryData.jobCards.length).toBe(1);
    expect(queryData.jobCards[0].jobNumber).toBe('JC-2026-0101');
  });
});
