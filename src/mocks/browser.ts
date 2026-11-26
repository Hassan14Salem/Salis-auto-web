import { setupWorker } from 'msw/browser';
import { jobCardHandlers } from './handlers';

export const worker = setupWorker(...jobCardHandlers);

if (import.meta.hot) {
  import.meta.hot.accept('./handlers', (mod) => {
    const updatedHandlers = mod?.jobCardHandlers;
    if (Array.isArray(updatedHandlers)) {
      worker.resetHandlers(...updatedHandlers);
    }
  });
}
