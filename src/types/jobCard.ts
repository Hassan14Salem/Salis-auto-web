import { z } from 'zod';

export const JOB_STAGES = [
  'CHECKED_IN',
  'INSPECTION',
  'AWAITING_APPROVAL',
  'IN_REPAIR',
  'QUALITY_CHECK',
  'READY_FOR_DELIVERY',
] as const;

export const JobStageSchema = z.enum(JOB_STAGES);
export type JobStage = z.infer<typeof JobStageSchema>;

export const LocalizedTextSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const ServiceLineCategorySchema = z.enum(['labor', 'parts', 'diagnostics']);
export type ServiceLineCategory = z.infer<typeof ServiceLineCategorySchema>;

export const ServiceLineSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  category: ServiceLineCategorySchema,
  quantity: z.number().int().positive(),
  unitPriceHalalas: z.number().int().nonnegative(),
});
export type ServiceLine = z.infer<typeof ServiceLineSchema>;

export const VehicleInfoSchema = z.object({
  make: LocalizedTextSchema,
  model: LocalizedTextSchema,
  year: z.number().int().min(1950).max(2100),
  plateNumber: LocalizedTextSchema,
});
export type VehicleInfo = z.infer<typeof VehicleInfoSchema>;

export const QuoteDecisionSchema = z.enum(['approve', 'reject']);
export type QuoteDecision = z.infer<typeof QuoteDecisionSchema>;

export const JobCardSummarySchema = z.object({
  id: z.string().min(1),
  jobNumber: z.string().min(1),
  stage: JobStageSchema,
  customerName: LocalizedTextSchema,
  vehicle: VehicleInfoSchema,
  technicianName: LocalizedTextSchema,
  totalHalalas: z.number().int().nonnegative(),
  serviceLineCount: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
  customerEmail: z.string().optional(),
  quoteDecision: QuoteDecisionSchema.optional(),
  quoteDecisionAt: z.string().datetime().optional(),
});
export type JobCardSummary = z.infer<typeof JobCardSummarySchema>;

export const JobCardDetailSchema = JobCardSummarySchema.extend({
  customerPhone: z.string().min(1),
  createdAt: z.string().datetime(),
  notes: LocalizedTextSchema.optional(),
  serviceLines: z.array(ServiceLineSchema).min(1),
});
export type JobCardDetail = z.infer<typeof JobCardDetailSchema>;

export const JobCardsListResponseSchema = z.object({
  jobCards: z.array(JobCardSummarySchema),
});
export type JobCardsListResponse = z.infer<typeof JobCardsListResponseSchema>;

export const JobCardDetailResponseSchema = z.object({
  jobCard: JobCardDetailSchema,
});
export type JobCardDetailResponse = z.infer<typeof JobCardDetailResponseSchema>;

export const AdvanceJobStageRequestSchema = z.object({
  nextStage: JobStageSchema.optional(),
});
export type AdvanceJobStageRequest = z.infer<typeof AdvanceJobStageRequestSchema>;

export const AdvanceJobStageResponseSchema = z.object({
  jobCard: JobCardDetailSchema,
});
export type AdvanceJobStageResponse = z.infer<typeof AdvanceJobStageResponseSchema>;

export const QuoteDecisionRequestSchema = z.object({
  decision: QuoteDecisionSchema,
});
export type QuoteDecisionRequest = z.infer<typeof QuoteDecisionRequestSchema>;

export const QuoteDecisionResponseSchema = z.object({
  jobCard: JobCardDetailSchema,
});
export type QuoteDecisionResponse = z.infer<typeof QuoteDecisionResponseSchema>;

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: LocalizedTextSchema,
  }),
});
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

export type Locale = 'ar' | 'en';
export type StageFilter = 'all' | JobStage;

export interface JobTotals {
  subtotalHalalas: number;
  vatHalalas: number;
  totalHalalas: number;
}
