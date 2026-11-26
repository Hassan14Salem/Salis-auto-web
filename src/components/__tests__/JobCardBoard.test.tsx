import { QueryClient } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { App } from '../../App';
import { server } from '../../mocks/server';
import { JOB_STAGES, type Locale } from '../../types/jobCard';
import {
  STAGE_BADGE_CLASSES,
  STAGE_DOT_CLASSES,
  STAGE_FILTER_ACTIVE_CLASSES,
} from '../stageStyles';

function renderBoard(initialLocale: Locale = 'ar') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const user = userEvent.setup();
  const result = render(<App queryClient={queryClient} initialLocale={initialLocale} />);

  return { user, queryClient, ...result };
}

describe('JobCardBoard integration', () => {
  it('renders in Arabic RTL by default with 12 job cards, 6 stage counts, filtering, search, and English LTR toggle', async () => {
    const { user, container } = renderBoard('ar');

    // Loading state first
    expect(screen.getByRole('status', { name: 'جارٍ تحميل أوامر العمل...' })).toBeInTheDocument();

    // RTL default root
    const dirWrapper = container.firstElementChild;
    expect(dirWrapper).toHaveAttribute('dir', 'rtl');
    expect(dirWrapper).toHaveAttribute('lang', 'ar');

    // Wait for table rows to load; no modal open initially
    const table = await screen.findByRole('table');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'رقم الأمر' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'رقم اللوحة' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'العميل' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'المركبة' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'المرحلة الحالية' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'الفني المسؤول' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'الإجمالي' })).toBeInTheDocument();

    const firstRow = await screen.findByTestId('job-card-jc-101');
    expect(firstRow).toHaveTextContent('JC-2026-0101');
    expect(firstRow).toHaveTextContent('تويوتا كامري 2023');
    expect(firstRow).toHaveTextContent('ر ي ض 4821');
    expect(firstRow).toHaveTextContent('عبدالله بن فهد القحطاني');
    expect(firstRow).toHaveTextContent('خالد السبيعي');
    expect(firstRow).toHaveTextContent('730.25 ر.س');

    // Stage filters with counts (12 total, 2 per stage)
    expect(screen.getByRole('button', { name: /الكل\s*12/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /تم الاستلام\s*2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /بانتظار الموافقة\s*2/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /قيد الإصلاح\s*2/ })).toBeInTheDocument();

    // Filter by stage
    await user.click(screen.getByRole('button', { name: /قيد الإصلاح\s*2/ }));
    expect(screen.queryByTestId('job-card-jc-101')).not.toBeInTheDocument();
    expect(screen.getByTestId('job-card-jc-104')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-jc-105')).toBeInTheDocument();

    // Reset to All and search by Arabic customer name
    await user.click(screen.getByRole('button', { name: /الكل\s*12/ }));
    const searchInput = screen.getByLabelText('بحث في أوامر العمل');
    await user.type(searchInput, 'سارة');
    expect(screen.getByTestId('job-card-jc-102')).toBeInTheDocument();
    expect(screen.queryByTestId('job-card-jc-101')).not.toBeInTheDocument();

    // Empty filtered state and reset button
    await user.clear(searchInput);
    await user.type(searchInput, 'NO_SUCH_PLATE_999');
    expect(screen.getByText('لا توجد نتائج مطابقة')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'إعادة ضبط الفلاتر' }));
    expect(screen.getByTestId('job-card-jc-101')).toBeInTheDocument();

    // Switch to English LTR
    await user.click(screen.getByRole('button', { name: 'التبديل إلى اللغة الإنجليزية' }));
    expect(dirWrapper).toHaveAttribute('dir', 'ltr');
    expect(dirWrapper).toHaveAttribute('lang', 'en');
    expect(screen.getByRole('heading', { name: 'Job-Card Board' })).toBeInTheDocument();
    expect(screen.getByTestId('job-card-jc-101')).toHaveTextContent('SAR 730.25');
    expect(screen.getByTestId('job-card-jc-101')).toHaveTextContent('Toyota Camry 2023');
  });

  it('opens job-card modal on row click, advances stage via POST /advance, and updates cache without refetching the list', async () => {
    let advanceRequestsCount = 0;
    let receivedBody: unknown = null;

    const requestLog: string[] = [];
    const onRequestStart = ({ request }: { request: Request }) => {
      const url = new URL(request.url);
      requestLog.push(`${request.method} ${url.pathname}`);
    };
    server.events.on('request:start', onRequestStart);

    try {
      const { user } = renderBoard('en');

      const row = await screen.findByTestId('job-card-jc-101');
      expect(requestLog.filter((r) => r === 'GET /api/job-cards')).toHaveLength(1);

      // Click row to open modal
      await user.click(row);
      const modal = await screen.findByRole('dialog');
      expect(modal).toHaveAttribute('aria-modal', 'true');
      expect(document.body.style.overflow).toBe('hidden');

      await waitFor(() => {
        expect(within(modal).getByTestId('details-subtotal')).toHaveTextContent('SAR 635.00');
      });
      expect(within(modal).getByTestId('details-vat')).toHaveTextContent('SAR 95.25');
      expect(within(modal).getByTestId('details-total')).toHaveTextContent('SAR 730.25');
      expect(within(modal).getByTestId('details-current-stage')).toHaveTextContent('Checked In');

      // Verify 6-stage horizontal stepper & services table inside modal
      const stepper = within(modal).getByTestId('details-stage-stepper');
      expect(within(stepper).getAllByRole('listitem')).toHaveLength(6);
      const servicesTable = within(modal).getByTestId('modal-services-table');
      expect(within(servicesTable).getByText('40,000 km Periodic Service & Engine Oil')).toBeInTheDocument();
      expect(within(servicesTable).getByText('OEM Oil Filter + Air Filter')).toBeInTheDocument();

      // Spy on POST /advance request body while returning updated job card
      server.use(
        http.post('/api/job-cards/:id/advance', async ({ request, params }) => {
          advanceRequestsCount += 1;
          receivedBody = await request.json();
          return HttpResponse.json({
            jobCard: {
              id: String(params.id),
              jobNumber: 'JC-2026-0101',
              stage: 'INSPECTION',
              customerName: { ar: 'عبدالله بن فهد القحطاني', en: 'Abdullah Fahad Al-Qahtani' },
              customerPhone: '+966 50 412 8891',
              vehicle: {
                make: { ar: 'تويوتا', en: 'Toyota' },
                model: { ar: 'كامري', en: 'Camry' },
                year: 2023,
                plateNumber: { ar: 'ر ي ض 4821', en: 'RYD 4821' },
              },
              technicianName: { ar: 'خالد السبيعي', en: 'Khalid Al-Subaie' },
              totalHalalas: 73025,
              serviceLineCount: 2,
              createdAt: '2026-11-25T07:30:00.000Z',
              updatedAt: '2026-11-25T11:30:00.000Z',
              serviceLines: [
                {
                  id: 'sl-101-1',
                  name: { ar: 'صيانة دورية 40,000 كم وتبديل زيت المحرك', en: '40,000 km Periodic Service & Engine Oil' },
                  category: 'labor',
                  quantity: 1,
                  unitPriceHalalas: 45000,
                },
                {
                  id: 'sl-101-2',
                  name: { ar: 'فلتر زيت أصلي + فلتر هواء', en: 'OEM Oil Filter + Air Filter' },
                  category: 'parts',
                  quantity: 1,
                  unitPriceHalalas: 18500,
                },
              ],
            },
          });
        }),
      );

      const listCountBeforeMove = requestLog.filter((r) => r === 'GET /api/job-cards').length;

      const moveButton = within(modal).getByTestId('move-to-next-stage-button');
      await user.click(moveButton);

      await waitFor(() => {
        expect(within(modal).getByTestId('details-current-stage')).toHaveTextContent('Inspection');
      });

      expect(advanceRequestsCount).toBe(1);
      expect(receivedBody).toEqual({ nextStage: 'INSPECTION' });

      // Success banner shown inside modal
      expect(within(modal).getByRole('status')).toHaveTextContent(
        'Job card successfully moved to: Inspection',
      );

      // Table row & filter counts updated via TanStack Query cache without extra GET /api/job-cards
      expect(screen.getByTestId('job-card-jc-101')).toHaveTextContent('Inspection');
      expect(screen.getByRole('button', { name: /Checked In\s*1/ })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Inspection\s*3/ })).toBeInTheDocument();
      expect(requestLog.filter((r) => r === 'GET /api/job-cards')).toHaveLength(listCountBeforeMove);
    } finally {
      server.events.removeListener('request:start', onRequestStart);
    }
  });

  it('supports Approve/Reject quote decisions for AWAITING_APPROVAL jobs including loading, success, and error states', async () => {
    const { user } = renderBoard('en');

    // Open AWAITING_APPROVAL card jc-103
    const row103 = await screen.findByTestId('job-card-jc-103');
    await user.click(row103);
    const modal = await screen.findByRole('dialog');

    await waitFor(() => {
      expect(within(modal).getByTestId('approve-quote-button')).toBeInTheDocument();
    });
    expect(within(modal).getByTestId('reject-quote-button')).toBeInTheDocument();
    expect(within(modal).queryByTestId('move-to-next-stage-button')).not.toBeInTheDocument();

    // Approve quote -> moves to IN_REPAIR
    await user.click(within(modal).getByTestId('approve-quote-button'));

    await waitFor(() => {
      expect(within(modal).getByTestId('details-current-stage')).toHaveTextContent('In Repair');
    });
    expect(within(modal).getByRole('status')).toHaveTextContent(
      'Quote approved and vehicle moved to In Repair.',
    );
    expect(screen.getByRole('button', { name: /Awaiting Approval\s*1/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /In Repair\s*3/ })).toBeInTheDocument();

    // Close modal and test Reject quote error + recovery on jc-108 (located on page 2 by default)
    await user.click(within(modal).getByRole('button', { name: 'Close details panel' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await user.click(screen.getByTestId('pagination-page-2'));
    await user.click(screen.getByTestId('job-card-jc-108'));
    const modal108 = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(modal108).getByTestId('reject-quote-button')).toBeInTheDocument();
    });

    // Simulate server error on reject
    server.use(
      http.post('/api/job-cards/:id/quote-decision', () =>
        HttpResponse.json(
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
        ),
      ),
    );

    await user.click(within(modal108).getByTestId('reject-quote-button'));
    const alert = await within(modal108).findByRole('alert');
    expect(alert).toHaveTextContent('Quote decision failed due to a simulated server error.');
    expect(within(modal108).getByTestId('details-current-stage')).toHaveTextContent('Awaiting Approval');

    // Recover and reject quote -> moves to READY_FOR_DELIVERY
    server.resetHandlers();
    await user.click(within(modal108).getByTestId('reject-quote-button'));
    await waitFor(() => {
      expect(within(modal108).getByTestId('details-current-stage')).toHaveTextContent('Ready for Delivery');
    });
    expect(within(modal108).getByRole('status')).toHaveTextContent(
      'Quote rejected and vehicle marked Ready for Delivery.',
    );
  });

  it('handles board fetch errors, malformed API responses, and stage-advance failures gracefully', async () => {
    // 1. Malformed API payload rejected by Zod
    server.use(
      http.get('/api/job-cards', () => HttpResponse.json({ unexpected: 'shape' })),
    );

    const { user } = renderBoard('en');
    expect(await screen.findByText('Failed to load job cards')).toBeInTheDocument();

    // Recover on retry
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    const row = await screen.findByTestId('job-card-jc-101');

    // 2. Open modal and simulate stage-advance error
    await user.click(row);
    const modal = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(modal).getByTestId('move-to-next-stage-button')).toBeInTheDocument();
    });

    server.use(
      http.post('/api/job-cards/:id/advance', () =>
        HttpResponse.json(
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
        ),
      ),
    );

    await user.click(within(modal).getByTestId('move-to-next-stage-button'));

    const alert = await within(modal).findByRole('alert');
    expect(alert).toHaveTextContent('Stage advance failed due to a simulated server error.');
    expect(within(modal).getByTestId('details-current-stage')).toHaveTextContent('Checked In');
  });

  it('closes modal via Close button, Escape key, and backdrop click, unlocks scroll, and applies 6 distinct stage colors', async () => {
    expect(JOB_STAGES).toEqual([
      'CHECKED_IN',
      'INSPECTION',
      'AWAITING_APPROVAL',
      'IN_REPAIR',
      'QUALITY_CHECK',
      'READY_FOR_DELIVERY',
    ]);
    expect(new Set(JOB_STAGES.map((stage) => STAGE_BADGE_CLASSES[stage])).size).toBe(6);
    expect(new Set(JOB_STAGES.map((stage) => STAGE_DOT_CLASSES[stage])).size).toBe(6);
    expect(new Set(JOB_STAGES.map((stage) => STAGE_FILTER_ACTIVE_CLASSES[stage])).size).toBe(6);

    const { user } = renderBoard('en');

    const row101 = await screen.findByTestId('job-card-jc-101');
    const row102 = screen.getByTestId('job-card-jc-102');

    // Open row 101 and close via Close button
    await user.click(row101);
    const modal1 = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(modal1).getByText('JC-2026-0101')).toBeInTheDocument();
    });
    expect(within(modal1).getByTestId('details-current-stage')).toHaveClass('bg-blue-50');
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(within(modal1).getByRole('button', { name: 'Close details panel' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');

    // Open row 102 and close via Escape key
    await user.click(row102);
    const modal2 = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(modal2).getByText('JC-2026-0102')).toBeInTheDocument();
    });
    expect(within(modal2).getByTestId('details-current-stage')).toHaveTextContent('Inspection');
    expect(within(modal2).getByTestId('details-current-stage')).toHaveClass('bg-purple-50');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Open row 101 and close via backdrop click
    await user.click(row101);
    const backdrop = await screen.findByTestId('job-card-modal-backdrop');
    await user.click(backdrop);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('paginates with default size 5, supports sizes 5/10/20 and page controls, filters full dataset, and resets to page 1', async () => {
    const { user } = renderBoard('ar');

    // Default page size = 5 on page 1 in Arabic
    await screen.findByTestId('job-card-jc-101');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('عرض 1–5 من أصل 12');
    expect(screen.getByTestId('pagination-page-size')).toHaveValue('5');
    expect(screen.getByTestId('pagination-prev')).toBeDisabled();
    expect(screen.getByTestId('pagination-next')).toBeEnabled();
    expect(screen.queryByTestId('job-card-jc-106')).not.toBeInTheDocument();

    // Navigate to page 2 using Next button
    await user.click(screen.getByTestId('pagination-next'));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('عرض 6–10 من أصل 12');
    expect(screen.getByTestId('job-card-jc-106')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-jc-110')).toBeInTheDocument();
    expect(screen.queryByTestId('job-card-jc-101')).not.toBeInTheDocument();

    // Navigate to page 3 via page number button
    await user.click(screen.getByTestId('pagination-page-3'));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('عرض 11–12 من أصل 12');
    expect(screen.getByTestId('job-card-jc-111')).toBeInTheDocument();
    expect(screen.getByTestId('job-card-jc-112')).toBeInTheDocument();
    expect(screen.getByTestId('pagination-next')).toBeDisabled();

    // Search operates across the complete dataset (finds jc-102 while on page 3) and resets to page 1
    const searchInput = screen.getByLabelText('بحث في أوامر العمل');
    await user.type(searchInput, 'سارة');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('عرض 1–1 من أصل 1');
    expect(screen.getByTestId('job-card-jc-102')).toBeInTheDocument();
    // Stage counts still reflect the complete 12-card dataset
    expect(screen.getByRole('button', { name: /الكل\s*12/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /قيد الإصلاح\s*2/ })).toBeInTheDocument();

    // Clear search and verify page 1 is active
    await user.click(screen.getByRole('button', { name: 'مسح البحث' }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('عرض 1–5 من أصل 12');

    // Switch to English and test page-size options 10 and 20 + stage filter page reset
    await user.click(screen.getByRole('button', { name: 'التبديل إلى اللغة الإنجليزية' }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–5 of 12');

    // Go to page 2 then change stage filter -> resets to page 1
    await user.click(screen.getByTestId('pagination-page-2'));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 6–10 of 12');

    await user.click(screen.getByRole('button', { name: /In Repair\s*2/ }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–2 of 2');
    expect(screen.getByTestId('pagination-page-1')).toHaveAttribute('aria-current', 'page');

    // Reset stage filter to All and test page size 10 and 20
    await user.click(screen.getByRole('button', { name: /All\s*12/ }));
    await user.click(screen.getByTestId('pagination-page-2'));
    await user.selectOptions(screen.getByTestId('pagination-page-size'), '10');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–10 of 12');
    expect(screen.getByTestId('pagination-page-1')).toHaveAttribute('aria-current', 'page');

    await user.selectOptions(screen.getByTestId('pagination-page-size'), '20');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–12 of 12');
    expect(screen.getByTestId('pagination-prev')).toBeDisabled();
    expect(screen.getByTestId('pagination-next')).toBeDisabled();
  });

  it('opens the details modal without error for all 12 job cards', async () => {
    const { user } = renderBoard('en');

    await screen.findByTestId('job-card-jc-101');
    await user.selectOptions(screen.getByTestId('pagination-page-size'), '20');

    const expectedIds = Array.from({ length: 12 }, (_, idx) => `jc-${101 + idx}`);
    for (const id of expectedIds) {
      await user.click(screen.getByTestId(`job-card-${id}`));
      const modal = await screen.findByRole('dialog');

      await waitFor(() => {
        expect(within(modal).getByTestId('details-total')).toBeInTheDocument();
      });
      expect(within(modal).queryByText('Unable to load job-card details.')).not.toBeInTheDocument();
      expect(within(modal).getByTestId('modal-services-table')).toBeInTheDocument();

      await user.click(within(modal).getByRole('button', { name: 'Close details panel' }));
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    }
  });
});
