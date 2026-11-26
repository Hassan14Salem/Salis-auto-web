import { setupServer } from 'msw/node';
import { jobCardHandlers } from './handlers';

export const server = setupServer(...jobCardHandlers);
