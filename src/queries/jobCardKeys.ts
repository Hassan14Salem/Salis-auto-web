export const jobCardKeys = {
  all: ['job-cards'] as const,
  list: () => [...jobCardKeys.all, 'list'] as const,
  detail: (id: string) => [...jobCardKeys.all, 'detail', id] as const,
};
