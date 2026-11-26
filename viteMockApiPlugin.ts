import type { Plugin, ViteDevServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  findMockJobCardById,
  listMockJobCardSummaries,
  resetMockJobCardById,
  resetMockJobCards,
  updateMockJobCard,
} from './src/mocks/data';
import { filterJobCards } from './src/domain/search';
import { getNextStage, isValidStageTransition } from './src/domain/stageTransitions';
import {
  AdvanceJobStageRequestSchema,
  QuoteDecisionRequestSchema,
  JOB_STAGES,
  type JobStage,
  type StageFilter,
} from './src/types/jobCard';

const MIN_NORMAL_DELAY_MS = 300;
const MAX_NORMAL_DELAY_MS = 800;
const STAGE_FAILURE_RATE = 0.1;

function sampleDelayMs(): number {
  return (
    MIN_NORMAL_DELAY_MS +
    Math.floor(Math.random() * (MAX_NORMAL_DELAY_MS - MIN_NORMAL_DELAY_MS + 1))
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
): void {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Length', Buffer.byteLength(payload));
  res.end(payload);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      if (!body.trim()) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export function viteMockApiPlugin(): Plugin {
  return {
    name: 'salis-vite-mock-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const urlStr = req.url ?? '';
        const parsedUrl = new URL(urlStr, 'http://localhost');
        const pathname = parsedUrl.pathname;

        // Only intercept /api/job-cards routes
        if (!pathname.startsWith('/api/job-cards')) {
          next();
          return;
        }

        const method = req.method?.toUpperCase();
        await delay(sampleDelayMs());

        // Check for simulated failure header or query
        const simulateError =
          req.headers['x-simulate-error'] === 'true' ||
          parsedUrl.searchParams.get('simulateError') === 'true';

        // 1. GET /api/job-cards
        if (method === 'GET' && (pathname === '/api/job-cards' || pathname === '/api/job-cards/')) {
          if (simulateError) {
            sendJson(res, 500, {
              error: {
                code: 'INTERNAL_ERROR',
                message: {
                  ar: 'حدث خطأ مؤقت في الخادم أثناء جلب أوامر العمل.',
                  en: 'Temporary server error while fetching job cards.',
                },
              },
            });
            return;
          }

          const rawStage = parsedUrl.searchParams.get('stage');
          const stageParam: StageFilter =
            rawStage && (JOB_STAGES as readonly string[]).includes(rawStage)
              ? (rawStage as JobStage)
              : 'all';
          const queryParam = parsedUrl.searchParams.get('q') ?? '';
          const customerEmailParam = parsedUrl.searchParams.get('customerEmail') ?? '';

          let allCards = listMockJobCardSummaries();
          if (customerEmailParam.trim().length > 0) {
            allCards = allCards.filter(
              (c) => c.customerEmail?.toLowerCase() === customerEmailParam.trim().toLowerCase(),
            );
          }
          const filteredCards = filterJobCards(allCards, stageParam, queryParam);

          sendJson(res, 200, {
            jobCards: filteredCards,
          });
          return;
        }

        // 2. POST /api/job-cards/:id/advance
        const advanceMatch = pathname.match(/^\/api\/job-cards\/([^/]+)\/advance\/?$/);
        if (method === 'POST' && advanceMatch) {
          if (simulateError) {
            sendJson(res, 500, {
              error: {
                code: 'SIMULATED_FAILURE',
                message: {
                  ar: 'فشل تحديث المرحلة بسبب خطأ في الخادم.',
                  en: 'Stage advance failed due to a simulated server error.',
                },
              },
            });
            return;
          }

          // 10% random transient failure strictly for stage advance
          if (Math.random() < STAGE_FAILURE_RATE) {
            sendJson(res, 500, {
              error: {
                code: 'TRANSIENT_STAGE_UPDATE_ERROR',
                message: {
                  ar: 'تعذر تحديث مرحلة أمر العمل مؤقتاً. يرجى المحاولة مرة أخرى.',
                  en: 'Temporary workshop server error while advancing stage. Please retry.',
                },
              },
            });
            return;
          }

          const cardId = decodeURIComponent(advanceMatch[1] ?? '');
          const existing = findMockJobCardById(cardId);
          if (!existing) {
            sendJson(res, 404, {
              error: {
                code: 'NOT_FOUND',
                message: {
                  ar: 'لم يتم العثور على أمر العمل المطلوب.',
                  en: 'Requested job card was not found.',
                },
              },
            });
            return;
          }

          let rawBody: unknown;
          try {
            rawBody = await readJsonBody(req);
          } catch {
            sendJson(res, 400, {
              error: {
                code: 'INVALID_JSON',
                message: {
                  ar: 'صيغة الطلب غير صالحة.',
                  en: 'Malformed JSON request payload.',
                },
              },
            });
            return;
          }

          let requestedNextStage: JobStage | undefined;
          if (rawBody !== undefined) {
            const parsedBody = AdvanceJobStageRequestSchema.safeParse(rawBody);
            if (!parsedBody.success) {
              sendJson(res, 400, {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: {
                    ar: 'بيانات الانتقال غير صالحة.',
                    en: 'Invalid stage advance payload.',
                  },
                },
              });
              return;
            }
            requestedNextStage = parsedBody.data.nextStage;
          }

          const canonicalNext = getNextStage(existing.stage);
          const targetStage = requestedNextStage ?? canonicalNext;

          if (!targetStage || !isValidStageTransition(existing.stage, targetStage)) {
            sendJson(res, 422, {
              error: {
                code: 'INVALID_TRANSITION',
                message: {
                  ar: 'لا يمكن نقل أمر العمل إلى هذه المرحلة وفق سير العمل.',
                  en: `Cannot transition job card from ${existing.stage} to ${targetStage ?? 'end'}.`,
                },
              },
            });
            return;
          }

          const updated = {
            ...existing,
            stage: targetStage,
            updatedAt: new Date().toISOString(),
          };
          updateMockJobCard(updated);

          sendJson(res, 200, {
            jobCard: updated,
            transition: {
              previousStage: existing.stage,
              currentStage: targetStage,
            },
          });
          return;
        }

        // 3. POST /api/job-cards/:id/quote-decision
        const quoteDecisionMatch = pathname.match(/^\/api\/job-cards\/([^/]+)\/quote-decision\/?$/);
        if (method === 'POST' && quoteDecisionMatch) {
          if (simulateError) {
            sendJson(res, 500, {
              error: {
                code: 'SIMULATED_FAILURE',
                message: {
                  ar: 'فشلت معالجة قرار التسعيرة بسبب خطأ في الخادم.',
                  en: 'Failed to record quote decision due to server error.',
                },
              },
            });
            return;
          }

          const cardId = decodeURIComponent(quoteDecisionMatch[1] ?? '');
          const existing = findMockJobCardById(cardId);
          if (!existing) {
            sendJson(res, 404, {
              error: {
                code: 'NOT_FOUND',
                message: {
                  ar: 'لم يتم العثور على أمر العمل المطلوب.',
                  en: 'Requested job card was not found.',
                },
              },
            });
            return;
          }

          if (existing.stage !== 'AWAITING_APPROVAL') {
            sendJson(res, 422, {
              error: {
                code: 'INVALID_STAGE_FOR_DECISION',
                message: {
                  ar: 'يمكن اتخاذ قرار التسعيرة فقط عندما يكون أمر العمل في مرحلة بانتظار الموافقة.',
                  en: 'Quote decisions can only be made when the job card is awaiting approval.',
                },
              },
            });
            return;
          }

          let rawBody: unknown;
          try {
            rawBody = await readJsonBody(req);
          } catch {
            sendJson(res, 400, {
              error: {
                code: 'INVALID_JSON',
                message: {
                  ar: 'صيغة الطلب غير صالحة.',
                  en: 'Malformed JSON request payload.',
                },
              },
            });
            return;
          }

          const parsedBody = QuoteDecisionRequestSchema.safeParse(rawBody);
          if (!parsedBody.success) {
            sendJson(res, 400, {
              error: {
                code: 'VALIDATION_ERROR',
                message: {
                  ar: 'قرار التسعيرة غير صالح. يجب اختيار الموافقة أو الرفض.',
                  en: 'Invalid quote decision payload.',
                },
              },
            });
            return;
          }

          const { decision } = parsedBody.data;
          const nextStage: JobStage = decision === 'approve' ? 'IN_REPAIR' : 'READY_FOR_DELIVERY';
          const now = new Date().toISOString();

          const updated = {
            ...existing,
            stage: nextStage,
            updatedAt: now,
            quoteDecision: decision,
            quoteDecisionAt: now,
          };
          updateMockJobCard(updated);

          sendJson(res, 200, {
            jobCard: updated,
            decision: {
              action: decision,
              resultStage: nextStage,
            },
          });
          return;
        }

        // 4. GET /api/job-cards/:id
        const detailMatch = pathname.match(/^\/api\/job-cards\/([^/]+)\/?$/);
        if (method === 'GET' && detailMatch) {
          if (simulateError) {
            sendJson(res, 500, {
              error: {
                code: 'INTERNAL_ERROR',
                message: {
                  ar: 'تعذر جلب تفاصيل أمر العمل من الخادم.',
                  en: 'Failed to retrieve job-card details from the server.',
                },
              },
            });
            return;
          }

          const cardId = decodeURIComponent(detailMatch[1] ?? '');
          const card = findMockJobCardById(cardId);
          if (!card) {
            sendJson(res, 404, {
              error: {
                code: 'NOT_FOUND',
                message: {
                  ar: 'لم يتم العثور على أمر العمل المطلوب.',
                  en: 'Requested job card was not found.',
                },
              },
            });
            return;
          }

          sendJson(res, 200, {
            jobCard: card,
          });
          return;
        }

        // 5. POST /api/job-cards/:id/reset or POST /api/job-cards/reset
        const resetMatch = pathname.match(/^\/api\/job-cards\/([^/]+)\/reset\/?$/);
        if (method === 'POST' && resetMatch) {
          const cardId = decodeURIComponent(resetMatch[1] ?? '');
          const resetCard = resetMockJobCardById(cardId);
          if (!resetCard) {
            sendJson(res, 404, {
              error: {
                code: 'NOT_FOUND',
                message: {
                  ar: 'لم يتم العثور على أمر العمل المطلوب لإعادة التعيين.',
                  en: 'Requested job card for reset was not found.',
                },
              },
            });
            return;
          }

          sendJson(res, 200, {
            jobCard: resetCard,
            message: 'Job card reset to initial state successfully.',
          });
          return;
        }

        if (method === 'POST' && (pathname === '/api/job-cards/reset' || pathname === '/api/job-cards/reset/')) {
          resetMockJobCards();
          sendJson(res, 200, {
            message: 'All job cards reset to initial state successfully.',
          });
          return;
        }

        next();
      });
    },
  };
}
