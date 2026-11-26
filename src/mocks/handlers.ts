import { delay, http, HttpResponse } from 'msw';
import { getNextStage, isValidStageTransition } from '../domain/stageTransitions';
import {
  AdvanceJobStageRequestSchema,
  QuoteDecisionRequestSchema,
  JOB_STAGES,
  type JobStage,
  type StageFilter,
} from '../types/jobCard';
import { filterJobCards } from '../domain/search';
import {
  findMockJobCardById,
  listMockJobCardSummaries,
  resetMockJobCardById,
  resetMockJobCards,
  updateMockJobCard,
} from './data';

const MIN_NORMAL_DELAY_MS = 300;
const MAX_NORMAL_DELAY_MS = 800;
const TEST_DELAY_MS = 15;
const DEFAULT_STAGE_FAILURE_RATE = 0.1;

function isTestEnvironment(): boolean {
  return typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
}

let stageFailureRateOverride: number | null = null;
let delayOverrideMs: number | null = null;

/**
 * Test-only helper to deterministically control random stage-advance failure probability.
 */
export function setStageFailureRateForTest(rate: number | null): void {
  stageFailureRateOverride = rate;
}

/**
 * Test-only helper to override mock response delay.
 */
export function setMockDelayForTest(ms: number | null): void {
  delayOverrideMs = ms;
}

export function sampleNormalDelayMs(): number {
  return MIN_NORMAL_DELAY_MS + Math.floor(Math.random() * (MAX_NORMAL_DELAY_MS - MIN_NORMAL_DELAY_MS + 1));
}

export function getMockResponseDelayMs(): number {
  if (delayOverrideMs !== null) {
    return delayOverrideMs;
  }
  if (isTestEnvironment()) {
    return TEST_DELAY_MS;
  }
  return sampleNormalDelayMs();
}

function shouldSimulateFailure(request: Request): boolean {
  const url = new URL(request.url);
  return request.headers.get('x-simulate-error') === 'true' || url.searchParams.get('simulateError') === 'true';
}

function shouldTriggerRandomStageFailure(): boolean {
  const rate = stageFailureRateOverride ?? (isTestEnvironment() ? 0 : DEFAULT_STAGE_FAILURE_RATE);
  if (rate <= 0) {
    return false;
  }
  return Math.random() < rate;
}

export const jobCardHandlers = [
  http.get('/api/job-cards', async ({ request }) => {
    await delay(getMockResponseDelayMs());

    if (shouldSimulateFailure(request)) {
      return HttpResponse.json(
        {
          error: {
            code: 'INTERNAL_ERROR',
            message: {
              ar: 'حدث خطأ مؤقت في الخادم أثناء جلب أوامر العمل.',
              en: 'Temporary server error while fetching job cards.',
            },
          },
        },
        { status: 500 },
      );
    }

    const url = new URL(request.url);
    const rawStage = url.searchParams.get('stage');
    const stageParam: StageFilter =
      rawStage && (JOB_STAGES as readonly string[]).includes(rawStage)
        ? (rawStage as JobStage)
        : 'all';
    const queryParam = url.searchParams.get('q') ?? '';
    const customerEmailParam = url.searchParams.get('customerEmail') ?? '';

    let allCards = listMockJobCardSummaries();
    if (customerEmailParam.trim().length > 0) {
      allCards = allCards.filter(
        (c) => c.customerEmail?.toLowerCase() === customerEmailParam.trim().toLowerCase(),
      );
    }
    const filteredCards = filterJobCards(allCards, stageParam, queryParam);

    return HttpResponse.json({
      jobCards: filteredCards,
    });
  }),

  http.get('/api/job-cards/:id', async ({ params, request }) => {
    await delay(getMockResponseDelayMs());

    if (shouldSimulateFailure(request)) {
      return HttpResponse.json(
        {
          error: {
            code: 'INTERNAL_ERROR',
            message: {
              ar: 'تعذر جلب تفاصيل أمر العمل من الخادم.',
              en: 'Failed to retrieve job-card details from the server.',
            },
          },
        },
        { status: 500 },
      );
    }

    const id = String(params.id ?? '');
    const card = findMockJobCardById(id);

    if (!card) {
      return HttpResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: {
              ar: 'لم يتم العثور على أمر العمل المطلوب.',
              en: 'Requested job card was not found.',
            },
          },
        },
        { status: 404 },
      );
    }

    return HttpResponse.json({ jobCard: card });
  }),

  http.post('/api/job-cards/:id/advance', async ({ params, request }) => {
    await delay(getMockResponseDelayMs());

    if (shouldSimulateFailure(request)) {
      return HttpResponse.json(
        {
          error: {
            code: 'SIMULATED_FAILURE',
            message: {
              ar: 'فشل تحديث المرحلة بسبب خطأ في الخادم.',
              en: 'Stage advance failed due to a simulated server error.',
            },
          },
        },
        { status: 500 },
      );
    }

    if (shouldTriggerRandomStageFailure()) {
      return HttpResponse.json(
        {
          error: {
            code: 'TRANSIENT_STAGE_UPDATE_ERROR',
            message: {
              ar: 'تعذر تحديث مرحلة أمر العمل مؤقتاً. يرجى المحاولة مرة أخرى.',
              en: 'Temporary workshop server error while advancing stage. Please retry.',
            },
          },
        },
        { status: 500 },
      );
    }

    const id = String(params.id ?? '');
    const existing = findMockJobCardById(id);

    if (!existing) {
      return HttpResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: {
              ar: 'لم يتم العثور على أمر العمل المطلوب.',
              en: 'Requested job card was not found.',
            },
          },
        },
        { status: 404 },
      );
    }

    const rawText = await request.text();
    let requestedNextStage: JobStage | undefined;

    if (rawText.trim().length > 0) {
      let rawBody: unknown;
      try {
        rawBody = JSON.parse(rawText);
      } catch {
        return HttpResponse.json(
          {
            error: {
              code: 'INVALID_JSON',
              message: {
                ar: 'صيغة الطلب غير صالحة.',
                en: 'Malformed JSON request payload.',
              },
            },
          },
          { status: 400 },
        );
      }

      const parsedBody = AdvanceJobStageRequestSchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: {
                ar: 'قيمة المرحلة المطلوبة غير صالحة.',
                en: 'Invalid target stage in request payload.',
              },
            },
          },
          { status: 400 },
        );
      }
      requestedNextStage = parsedBody.data.nextStage;
    }

    const targetStage = requestedNextStage ?? getNextStage(existing.stage);
    if (!targetStage || !isValidStageTransition(existing.stage, targetStage)) {
      return HttpResponse.json(
        {
          error: {
            code: 'INVALID_STAGE_TRANSITION',
            message: {
              ar: 'انتقال غير مسموح به بين مراحل أمر العمل.',
              en: `Invalid stage transition from "${existing.stage}" to "${String(targetStage)}".`,
            },
          },
        },
        { status: 422 },
      );
    }

    const updated = {
      ...existing,
      stage: targetStage,
      updatedAt: new Date().toISOString(),
    };
    updateMockJobCard(updated);

    return HttpResponse.json({ jobCard: updated });
  }),

  http.post('/api/job-cards/:id/quote-decision', async ({ params, request }) => {
    await delay(getMockResponseDelayMs());

    if (shouldSimulateFailure(request)) {
      return HttpResponse.json(
        {
          error: {
            code: 'SIMULATED_FAILURE',
            message: {
              ar: 'فشل تسجيل قرار عرض السعر بسبب خطأ في الخادم.',
              en: 'Quote decision failed due to a simulated server error.',
            },
          },
        },
        { status: 500 },
      );
    }

    const id = String(params.id ?? '');
    const existing = findMockJobCardById(id);

    if (!existing) {
      return HttpResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: {
              ar: 'لم يتم العثور على أمر العمل المطلوب.',
              en: 'Requested job card was not found.',
            },
          },
        },
        { status: 404 },
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return HttpResponse.json(
        {
          error: {
            code: 'INVALID_JSON',
            message: {
              ar: 'صيغة الطلب غير صالحة.',
              en: 'Malformed JSON request payload.',
            },
          },
        },
        { status: 400 },
      );
    }

    const parsedBody = QuoteDecisionRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return HttpResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: {
              ar: 'قرار عرض السعر غير صالح.',
              en: 'Invalid quote decision; expected "approve" or "reject".',
            },
          },
        },
        { status: 400 },
      );
    }

    if (existing.stage !== 'AWAITING_APPROVAL') {
      return HttpResponse.json(
        {
          error: {
            code: 'INVALID_STAGE_FOR_QUOTE_DECISION',
            message: {
              ar: 'قرار عرض السعر متاح فقط عندما يكون أمر العمل بانتظار الموافقة.',
              en: `Quote decision is only allowed when stage is AWAITING_APPROVAL (current: "${existing.stage}").`,
            },
          },
        },
        { status: 422 },
      );
    }

    const targetStage: JobStage =
      parsedBody.data.decision === 'approve' ? 'IN_REPAIR' : 'READY_FOR_DELIVERY';
    const now = new Date().toISOString();

    const updated = {
      ...existing,
      stage: targetStage,
      updatedAt: now,
      quoteDecision: parsedBody.data.decision,
      quoteDecisionAt: now,
    };
    updateMockJobCard(updated);

    return HttpResponse.json({ jobCard: updated });
  }),

  http.post('/api/job-cards/:id/reset', async ({ params }) => {
    await delay(getMockResponseDelayMs());
    const id = String(params.id ?? '');
    const resetCard = resetMockJobCardById(id);
    if (!resetCard) {
      return HttpResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: {
              ar: 'لم يتم العثور على أمر العمل المطلوب لإعادة التعيين.',
              en: 'Requested job card for reset was not found.',
            },
          },
        },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      jobCard: resetCard,
      message: 'Job card reset to initial state successfully.',
    });
  }),

  http.post('/api/job-cards/reset', async () => {
    await delay(getMockResponseDelayMs());
    resetMockJobCards();
    return HttpResponse.json({
      message: 'All job cards reset to initial state successfully.',
    });
  }),
];
