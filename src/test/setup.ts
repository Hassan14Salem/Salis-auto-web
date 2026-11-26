import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetMockJobCards } from '../mocks/data';
import { setMockDelayForTest, setStageFailureRateForTest } from '../mocks/handlers';
import { server } from '../mocks/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  resetMockJobCards();
  setStageFailureRateForTest(null);
  setMockDelayForTest(null);
});

afterAll(() => {
  server.close();
});
