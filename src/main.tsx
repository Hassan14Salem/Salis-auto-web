import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// In development, the Vite Dev Middleware (`viteMockApiPlugin`) handles all /api/job-cards endpoints
// directly on the Vite dev server, avoiding Service Worker idle termination and client tracking issues.
// MSW remains active in test environments via `msw/node` in `src/test/setup.ts`.
async function enableMocking(): Promise<void> {
  // If explicitly requested to run MSW in browser, allow it via VITE_ENABLE_BROWSER_MSW=true
  if (import.meta.env.VITE_ENABLE_BROWSER_MSW === 'true') {
    const { worker } = await import('./mocks/browser');
    await worker.start({
      onUnhandledRequest: 'bypass',
    });
  } else if ('serviceWorker' in navigator) {
    // Unregister any stale Service Worker from earlier sessions to ensure all browser requests hit Vite dev server
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const reg of registrations) {
      await reg.unregister();
    }
  }
}

enableMocking().then(() => {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element #root not found');
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
