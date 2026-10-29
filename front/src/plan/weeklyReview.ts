// Types
import type { WeeklyReviewDecision } from "@/plan/types";

export type WeeklyReviewInput = {
  progressing: boolean;
  stalledWeeks: number;
  goodRecovery: boolean;
  yellowRedDays: number;
  liftsDown: boolean;
};

/**
 * FR-B15: offline weekly review → `request_proposal` when Slice E should call
 * `POST /proposals/requests` (see `weeklyReviewFlow.ts`).
 */
export const weeklyReview = (input: WeeklyReviewInput): WeeklyReviewDecision => {
  if (input.yellowRedDays >= 3 || input.liftsDown) {
    return "request_proposal";
  }
  if (input.stalledWeeks >= 2 && input.goodRecovery) {
    return "request_proposal";
  }
  return "keep";
};

/** FR-B16: 7-day average ≥ 1 h under baseline. */
export const hasChronicShortSleep = (avgHours7: number, baselineHours: number): boolean =>
  baselineHours - avgHours7 >= 1;
