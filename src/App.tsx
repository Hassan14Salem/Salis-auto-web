import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { JobCardBoard } from './components/JobCardBoard';
import { LocaleProvider } from './i18n/LocaleContext';
import type { Locale } from './types/jobCard';

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

interface AppProps {
  queryClient?: QueryClient;
  initialLocale?: Locale;
}

export function App({ queryClient: providedClient, initialLocale = 'ar' }: AppProps) {
  const [defaultClient] = useState(createAppQueryClient);
  const client = providedClient ?? defaultClient;

  return (
    <QueryClientProvider client={client}>
      <LocaleProvider initialLocale={initialLocale}>
        <JobCardBoard />
      </LocaleProvider>
    </QueryClientProvider>
  );
}

export default App;
