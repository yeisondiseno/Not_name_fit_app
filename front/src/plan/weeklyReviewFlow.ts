// Utils
import * as Crypto from "expo-crypto";
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { isoMondayOf } from "@/plan/dates";
import { getFlag } from "@/flags/flags";
import {
  requestProposalWithOutbox,
  syncProposalsFromServer,
} from "@/plan/proposalService";
import { weeklyReview, type WeeklyReviewInput } from "@/plan/weeklyReview";
import { getActivePlan } from "@/repositories/planRepository";
import { getPendingProposal } from "@/repositories/proposalRepository";
import { getRecoveryScoresRange } from "@/repositories/recoveryScoreRepository";
import { computeLiftsDown } from "@/plan/liftsDown";
import { getAllExerciseLogs } from "@/repositories/exerciseLogRepository";
import { getWorkoutLogsRange } from "@/repositories/workoutRepository";
import { getSyncCursor, getSyncMetadata, setSyncMetadata } from "@/sync/syncMetadata";

const WEEKLY_REVIEW_KEY = "weekly_review.last_week_start";

const resolveReason = (
  input: WeeklyReviewInput,
): { reason_key: string; reason_params: Record<string, number> } => {
  if (input.liftsDown) {
    return { reason_key: "training.proposal.liftsDown", reason_params: {} };
  }
  if (input.yellowRedDays >= 3) {
    return {
      reason_key: "training.proposal.recoveryWeek",
      reason_params: { yellow_red_days: input.yellowRedDays },
    };
  }
  return {
    reason_key: "training.proposal.stalledProgress",
    reason_params: { stalled_weeks: input.stalledWeeks },
  };
};

export const buildWeeklyReviewInput = async (userId: string): Promise<WeeklyReviewInput> => {
  const date = todayIsoDate();
  const weekStart = isoMondayOf(date);
  const scores = await getRecoveryScoresRange(userId, offsetIsoDate(weekStart, -6), date);
  const yellowRedDays = scores.filter((row) => row.band === "yellow" || row.band === "red").length;
  const from = offsetIsoDate(date, -14);
  const history = await getWorkoutLogsRange(userId, from, date);
  const planLogs = history.filter((row) => row.source === "plan" && row.outcome !== "skipped");
  const progressing = planLogs.length >= 2;
  const exerciseLogs = await getAllExerciseLogs(userId);
  const recentLogs = exerciseLogs.filter(
    (row) => row.updatedAt >= `${from}T00:00:00.000Z` && row.deletedAt == null,
  );
  const liftsDown = computeLiftsDown(recentLogs, history);
  return {
    progressing,
    stalledWeeks: progressing ? 0 : 2,
    goodRecovery: yellowRedDays <= 1,
    yellowRedDays,
    liftsDown,
  };
};

export const maybeRunWeeklyProposalRequest = async (userId: string): Promise<void> => {
  if (!getFlag("slice_e_coach_proposals")) {
    return;
  }
  const weekStart = isoMondayOf(todayIsoDate());
  const lastRun = await getSyncMetadata(WEEKLY_REVIEW_KEY);
  if (lastRun === weekStart) {
    await syncProposalsFromServer(userId).catch(() => undefined);
    return;
  }

  const pending = await getPendingProposal(userId);
  if (pending) {
    return;
  }

  const input = await buildWeeklyReviewInput(userId);
  const decision = weeklyReview(input);
  if (decision !== "request_proposal") {
    await setSyncMetadata(WEEKLY_REVIEW_KEY, weekStart);
    return;
  }

  const plan = await getActivePlan(userId);
  if (!plan) {
    return;
  }

  const reason = resolveReason(input);
  await requestProposalWithOutbox(userId, {
    client_id: Crypto.randomUUID(),
    plan_id: plan.id,
    base_plan_version: plan.version,
    reason_key: reason.reason_key,
    reason_params: reason.reason_params,
  });
  await syncProposalsFromServer(userId).catch(() => undefined);
  await setSyncMetadata(WEEKLY_REVIEW_KEY, weekStart);
};

/** No-op when sync cursor unset — avoids proposal calls before first sync. */
export const runWeeklyReviewIfReady = async (userId: string): Promise<void> => {
  const cursor = await getSyncCursor();
  if (!cursor) {
    return;
  }
  await maybeRunWeeklyProposalRequest(userId);
};
