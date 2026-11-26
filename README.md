# SALIS AUTO — Bilingual Workshop Job-Card Board

A bilingual (Arabic RTL default / English LTR) automotive workshop job-card management dashboard built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **TanStack Query**, **Zod**, and **MSW (Mock Service Worker)**.

---

## Setup & Scripts

### Prerequisites
- **Node.js** v20+
- **npm** v10+

### Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (MSW mock API enabled automatically)
npm run dev

# 3. Run unit & integration tests (Vitest + React Testing Library + MSW)
npm test

# 4. Run strict TypeScript type-checking
npm run typecheck

# 5. Build production bundle
npm run build

# 6. Preview production build locally
npm run preview
```

### Environment Variables (Optional)
- `VITE_ENABLE_MOCKS`: Set to `'false'` to disable the browser MSW worker when pointing to a real backend.
- `VITE_API_BASE_URL`: Optional API base URL prefix (defaults to `''` for same-origin `/api/...`).

---

## Project Structure

```text
├── index.html                        # Root HTML (defaults to lang="ar" dir="rtl")
├── public/
│   └── mockServiceWorker.js          # Generated MSW service worker script
├── src/
│   ├── App.tsx                       # QueryClientProvider + LocaleProvider root
│   ├── main.tsx                      # App bootstrap + conditional MSW worker startup
│   ├── domain/
│   │   ├── money.ts                  # Integer-halala subtotal, 15% VAT, total & SAR formatting
│   │   ├── search.ts                 # Bilingual Arabic/Latin text normalization, filtering & stage counts
│   │   ├── stageTransitions.ts       # Sequential stage transition rules
│   │   └── __tests__/                # Unit tests for money & search/stage domain logic
│   ├── i18n/
│   │   ├── LocaleContext.tsx         # Arabic/English context syncing html[lang] & html[dir]
│   │   └── translations.ts           # Complete AR & EN dictionaries
│   ├── mocks/
│   │   ├── browser.ts                # MSW browser worker
│   │   ├── server.ts                 # MSW Node server for Vitest
│   │   ├── data.ts                   # 12 bilingual job cards across all 6 stages
│   │   ├── handlers.ts               # MSW REST handlers, 300-800ms delay & ~10% advance failure
│   │   └── __tests__/handlers.test.ts# Mock API endpoint & error simulation tests
│   ├── queries/
│   │   ├── jobCardKeys.ts            # TanStack Query key factory
│   │   └── useJobCards.ts            # Queries & mutations updating query cache directly
│   ├── services/
│   │   └── jobCardsApi.ts            # Fetch client + runtime Zod schema validation
│   ├── types/
│   │   └── jobCard.ts                # Strict TypeScript types & Zod schemas
│   ├── components/
│   │   ├── Header.tsx                # Top brand bar & Arabic/English switcher
│   │   ├── BoardToolbar.tsx          # Search input & 6 stage filter tabs with live counts
│   │   ├── JobCardsTable.tsx         # Responsive job-cards table with selected-row highlight
│   │   ├── JobCardDetailsModal.tsx   # Accessible modal: metadata, 6-stage stepper, items, VAT, actions
│   │   ├── JobCardBoard.tsx          # Main board orchestrating queries, filters & modal state
│   │   ├── stageStyles.ts            # Consistent 6-stage soft color palette
│   │   └── __tests__/JobCardBoard.test.tsx
│   └── test/
│       └── setup.ts                  # Jest-DOM setup & MSW lifecycle/reset hooks
```

---

## Mock API Contract

All endpoints are intercepted by MSW in `src/mocks/handlers.ts` with a simulated `300–800ms` delay in browser mode (`15ms` in `NODE_ENV === 'test'`):

- `GET /api/job-cards?stage=&q=` — Returns `{ jobCards: JobCardSummary[] }` with optional filtering by stage and search query.
- `GET /api/job-cards/:id` — Returns `{ jobCard: JobCardDetail }` with service lines and reception notes (`404` if missing).
- `POST /api/job-cards/:id/advance` — Advances a job card to the next sequential stage (`CHECKED_IN` → `INSPECTION` → `AWAITING_APPROVAL` → `IN_REPAIR` → `QUALITY_CHECK` → `READY_FOR_DELIVERY`). Simulates ~10% transient `500` failures in normal mode (deterministically controllable in tests) and rejects invalid transitions with `422`.
- `POST /api/job-cards/:id/quote-decision` — Accepts `{ "decision": "approve" | "reject" }` when stage is `AWAITING_APPROVAL` (`422` otherwise).

---

## Visual Verification & Screenshots

Screenshots demonstrating desktop (1440px) and tablet (768px) in Arabic RTL and English LTR are archived under `docs/screenshots/`:
- `docs/screenshots/desktop-rtl-board.png` — Desktop 1440px dashboard in Arabic RTL.
- `docs/screenshots/desktop-ltr-board.png` — Desktop 1440px dashboard in English LTR.
- `docs/screenshots/desktop-rtl-modal.png` — Desktop 1440px details modal in Arabic RTL.
- `docs/screenshots/tablet-rtl-board.png` — Tablet 768px dashboard with horizontal scroll table.
- `docs/screenshots/tablet-rtl-modal.png` — Tablet 768px details modal.

Deterministic error simulation is supported on any endpoint via `x-simulate-error: true` header or `?simulateError=true`.

---

## Key Decisions & Assumptions

1. **Six Workshop Stages & Quote Rejection Behavior**:
   - Uses `CHECKED_IN`, `INSPECTION`, `AWAITING_APPROVAL`, `IN_REPAIR`, `QUALITY_CHECK`, and `READY_FOR_DELIVERY`.
   - When a job card is in `AWAITING_APPROVAL`, the modal footer presents **Approve Quote** and **Reject Quote** actions (`POST /api/job-cards/:id/quote-decision`).
   - **Assumption**: Approving a quote moves the job card to `IN_REPAIR`; rejecting a quote moves it to `READY_FOR_DELIVERY` (customer declined repair and vehicle is ready for pickup).
2. **Integer-Safe Monetary Math**:
   - All monetary amounts are stored as integer halalas (`1 SAR = 100 halalas`).
   - 15% VAT is computed with integer half-up rounding (`Math.floor((subtotal * 15 + 50) / 100)`) in `src/domain/money.ts` to avoid floating-point drift.
   - Arabic SAR formatting uses Western digits (`ar-SA-u-nu-latn`, e.g., `730.25 ر.س`) for numeric consistency with plate numbers, job numbers, and percentages.
3. **Performance & Caching**:
   - Successful `advance` and `quote-decision` mutations update both `jobCardKeys.detail(id)` and `jobCardKeys.list()` directly via `queryClient.setQueryData` instead of refetching the entire board.
   - Search and stage filtering run synchronously client-side over the loaded dataset without debouncing so input feels instantaneous.
4. **Master-Detail Modal & RTL/LTR Mirroring**:
   - Uses a single centered modal (`role="dialog"`, `aria-modal="true"`) with Escape/backdrop dismissal, body scroll lock, focus trapping, and CSS logical properties (`ps-`/`pe-`, `start-`/`end-`, `border-s-`, `rtl:rotate-180`).
5. **In-Memory Mock Persistence**:
   - Stage changes persist in memory during the session and reset on full page reload.

---

## AI Tools Used

- **Antigravity (Google DeepMind AI coding assistant)** was used to scaffold the Vite/React/TypeScript project, draft the domain logic, MSW handlers, responsive UI components, and Vitest/React Testing Library test suite. All generated code was verified with `tsc --noEmit`, `vitest run`, and `vite build`.

---

## What Could Be Improved With More Time

- **Live Browser & Visual Regression Testing**: Add Playwright end-to-end tests across `1440px`, `768px`, and mobile viewports in both Arabic RTL and English LTR, along with screenshots/recordings.
- **Persistent Mock Storage**: Persist MSW mutations to `sessionStorage` or `IndexedDB` so stage updates survive browser refreshes during QA.
- **Role-Based / Technician Filtering & Sorting**: Add column sorting (e.g., by total SAR or updated time) and technician filtering on the table.
- **Real Backend Integration & Audit Log**: Connect `src/services/jobCardsApi.ts` to a live REST backend and display stage transition timestamps/history in the modal.
