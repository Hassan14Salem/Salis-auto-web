import type { JobStage } from '../types/jobCard';
import { JOB_STAGES } from '../types/jobCard';

/**
 * Returns the next sequential stage for a job card, or null if it is already at the terminal stage.
 */
export function getNextStage(currentStage: JobStage): JobStage | null {
  const index = JOB_STAGES.indexOf(currentStage);
  if (index === -1 || index >= JOB_STAGES.length - 1) {
    return null;
  }
  return JOB_STAGES[index + 1] ?? null;
}

/**
 * Validates that a transition strictly moves forward by exactly one stage.
 */
export function isValidStageTransition(fromStage: JobStage, toStage: JobStage): boolean {
  return getNextStage(fromStage) === toStage;
}
