import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import {
  advanceJobCardStage,
  fetchJobCardById,
  fetchJobCards,
  submitQuoteDecision,
} from '../services/jobCardsApi';
import type { JobCardDetail, JobCardSummary, JobStage, QuoteDecision } from '../types/jobCard';
import { jobCardKeys } from './jobCardKeys';

const DEFAULT_STALE_TIME_MS = 5_000;
const REFETCH_INTERVAL_MS = 5_000;

export function useJobCardsQuery() {
  return useQuery({
    queryKey: jobCardKeys.list(),
    queryFn: fetchJobCards,
    staleTime: DEFAULT_STALE_TIME_MS,
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchOnWindowFocus: true,
  });
}

export function useJobCardDetailQuery(jobCardId: string | null) {
  return useQuery({
    queryKey: jobCardKeys.detail(jobCardId ?? ''),
    queryFn: () => {
      if (!jobCardId) {
        throw new Error('Job card ID is required');
      }
      return fetchJobCardById(jobCardId);
    },
    enabled: jobCardId !== null,
    staleTime: DEFAULT_STALE_TIME_MS,
    refetchInterval: jobCardId ? REFETCH_INTERVAL_MS : false,
    refetchOnWindowFocus: true,
  });
}

export interface AdvanceStageVariables {
  id: string;
  nextStage?: JobStage;
}

export interface QuoteDecisionVariables {
  id: string;
  decision: QuoteDecision;
}

function toSummary(detail: JobCardDetail): JobCardSummary {
  return {
    id: detail.id,
    jobNumber: detail.jobNumber,
    stage: detail.stage,
    customerName: detail.customerName,
    vehicle: detail.vehicle,
    technicianName: detail.technicianName,
    totalHalalas: detail.totalHalalas,
    serviceLineCount: detail.serviceLineCount,
    updatedAt: detail.updatedAt,
    customerEmail: detail.customerEmail,
    quoteDecision: detail.quoteDecision,
    quoteDecisionAt: detail.quoteDecisionAt,
  };
}

function syncUpdatedJobCardInCache(queryClient: QueryClient, updatedDetail: JobCardDetail): void {
  queryClient.setQueryData<JobCardDetail>(
    jobCardKeys.detail(updatedDetail.id),
    updatedDetail,
  );

  queryClient.setQueryData<JobCardSummary[]>(
    jobCardKeys.list(),
    (existingList) => {
      if (!existingList) {
        return existingList;
      }
      const updatedSummary = toSummary(updatedDetail);
      return existingList.map((item) =>
        item.id === updatedDetail.id ? updatedSummary : item,
      );
    },
  );
}

export function useAdvanceJobCardStageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, nextStage }: AdvanceStageVariables) => advanceJobCardStage(id, nextStage),
    onSuccess: (updatedDetail) => {
      syncUpdatedJobCardInCache(queryClient, updatedDetail);
    },
  });
}

export function useQuoteDecisionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, decision }: QuoteDecisionVariables) => submitQuoteDecision(id, decision),
    onSuccess: (updatedDetail) => {
      syncUpdatedJobCardInCache(queryClient, updatedDetail);
    },
  });
}
