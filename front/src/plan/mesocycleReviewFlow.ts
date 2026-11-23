import * as Crypto from "expo-crypto";
import { trackEvent } from "@/analytics/events";
import { postPlanReview, type PlanReviewKind } from "@/api/planReviewsApi";
import { postSystemProposal } from "@/api/proposalsApi";
import { getFlag } from "@/flags/flags";
import {
  closeMesocycle,
  closingFunctionVersion,
  weekTwoReview,
  type ClosingInputs,
} from "@/plan/closeMesocycle";
import { buildClosingInputs } from "@/plan/buildClosingInputs";
import { mapRemoteProposal, syncProposalsFromServer } from "@/plan/proposalService";
import { upsertPlanProposal } from "@/repositories/proposalRepository";
import { getActivePlan } from "@/repositories/planRepository";
import { getAllExerciseLogs } from "@/repositories/exerciseLogRepository";
import { getWorkoutLogsRange } from "@/repositories/workoutRepository";
import { getSyncMetadata, setSyncMetadata } from "@/sync/syncMetadata";

const reviewMetaKey = (kind: PlanReviewKind) => `plan_review.done.${kind}`;

const originForKind = (kind: PlanReviewKind): "system_closing" | "system_review" =>
  kind === "week2" ? "system_review" : "system_closing";

export const runMesocycleReviewIfDue = async (userId: string): Promise<void> => {
  if (!getFlag("v3_mesocycle_closing")) {
    return;
  }
  const plan = await getActivePlan(userId);
  if (!plan) {
    return;
  }

  const start = new Date(`${plan.startsOn}T12:00:00Z`).getTime();
  const today = new Date().getTime();
  const weekIndex = Math.max(1, Math.floor((today - start) / (7 * 86_400_000)) + 1);
  let kind: PlanReviewKind | null = null;
  if (weekIndex === 2) {
    kind = "week2";
  } else if (weekIndex >= plan.mesocycleWeeks) {
    kind = "closing";
  }
  if (!kind) {
    return;
  }

  const marker = await getSyncMetadata(reviewMetaKey(kind));
  if (marker === plan.id) {
    return;
  }

  const workouts = await getWorkoutLogsRange(userId, plan.startsOn, plan.endsOn);
  const exerciseLogs = await getAllExerciseLogs(userId);
  const summary = await buildClosingInputs({
    userId,
    workouts,
    exerciseLogs,
    planStart: plan.startsOn,
    planEnd: plan.endsOn,
  });

  const evaluated =
    kind === "week2"
      ? weekTwoReview(summary as ClosingInputs)
      : closeMesocycle(summary as ClosingInputs);

  const clientId = Crypto.randomUUID();
  const review = await postPlanReview({
    client_id: clientId,
    plan_id: plan.id,
    kind,
    function_version: closingFunctionVersion(),
    decision_code: evaluated.decision_code,
    inputs_summary: summary,
  });

  trackEvent(kind === "week2" ? "review_card_shown" : "review_card_shown", {
    review_kind: kind === "week2" ? "week2" : "closing",
  });

  if (evaluated.decision_code === "keep_repeat_insufficient_data") {
    await setSyncMetadata(reviewMetaKey(kind), plan.id);
    return;
  }

  const proposalClientId = Crypto.randomUUID();
  const proposal = await postSystemProposal({
    client_id: proposalClientId,
    origin: originForKind(kind),
    plan_id: plan.id,
    review_id: review.id,
  });
  await upsertPlanProposal(userId, mapRemoteProposal(userId, proposal));
  await syncProposalsFromServer(userId).catch(() => undefined);
  await setSyncMetadata(reviewMetaKey(kind), plan.id);
};