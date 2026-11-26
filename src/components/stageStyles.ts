import type { JobStage, ServiceLineCategory } from '../types/jobCard';

/**
 * Consistent per-stage color system across table badges, stage filter tabs,
 * and modal progress indicators:
 * - CHECKED_IN: Blue
 * - INSPECTION: Purple
 * - AWAITING_APPROVAL: Amber / Orange
 * - IN_REPAIR: Cyan
 * - QUALITY_CHECK: Indigo
 * - READY_FOR_DELIVERY: Green
 */
export const STAGE_BADGE_CLASSES: Record<JobStage, string> = {
  CHECKED_IN: 'bg-blue-50 text-blue-700 border-blue-200',
  INSPECTION: 'bg-purple-50 text-purple-700 border-purple-200',
  AWAITING_APPROVAL: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_REPAIR: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  QUALITY_CHECK: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  READY_FOR_DELIVERY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const STAGE_DOT_CLASSES: Record<JobStage, string> = {
  CHECKED_IN: 'bg-blue-600',
  INSPECTION: 'bg-purple-600',
  AWAITING_APPROVAL: 'bg-brand-orange',
  IN_REPAIR: 'bg-cyan-600',
  QUALITY_CHECK: 'bg-indigo-600',
  READY_FOR_DELIVERY: 'bg-emerald-600',
};

export const STAGE_FILTER_ACTIVE_CLASSES: Record<JobStage, string> = {
  CHECKED_IN: 'bg-blue-50 text-blue-900 border-blue-400 ring-1 ring-blue-300/70',
  INSPECTION: 'bg-purple-50 text-purple-900 border-purple-400 ring-1 ring-purple-300/70',
  AWAITING_APPROVAL: 'bg-amber-50 text-amber-900 border-amber-400 ring-1 ring-amber-300/70',
  IN_REPAIR: 'bg-cyan-50 text-cyan-900 border-cyan-400 ring-1 ring-cyan-300/70',
  QUALITY_CHECK: 'bg-indigo-50 text-indigo-900 border-indigo-400 ring-1 ring-indigo-300/70',
  READY_FOR_DELIVERY: 'bg-emerald-50 text-emerald-900 border-emerald-400 ring-1 ring-emerald-300/70',
};

export const STAGE_FILTER_COUNT_ACTIVE_CLASSES: Record<JobStage, string> = {
  CHECKED_IN: 'bg-blue-100 text-blue-800',
  INSPECTION: 'bg-purple-100 text-purple-800',
  AWAITING_APPROVAL: 'bg-amber-100 text-amber-900',
  IN_REPAIR: 'bg-cyan-100 text-cyan-900',
  QUALITY_CHECK: 'bg-indigo-100 text-indigo-800',
  READY_FOR_DELIVERY: 'bg-emerald-100 text-emerald-800',
};

export const CATEGORY_BADGE_CLASSES: Record<ServiceLineCategory, string> = {
  labor: 'bg-blue-50 text-brand-blue border-blue-200',
  parts: 'bg-orange-50 text-orange-800 border-orange-200',
  diagnostics: 'bg-purple-50 text-purple-700 border-purple-200',
};
