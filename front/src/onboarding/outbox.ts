// Utils
import { ApiError } from "@/api/client";
import { completeOnboarding, patchOnboarding, postConsent } from "@/api/onboardingApi";
import { postProposalDecision, postProposalRequest } from "@/api/proposalsApi";
import { postHealthScreening } from "@/api/screeningApi";
import {
  deleteOutboxEntry,
  incrementOutboxAttempt,
  listOutbox,
  type OutboxEntry,
} from "@/onboarding/onboardingRepository";
import {
  flushOutboxWith,
  type FlushResult,
} from "@/onboarding/outboxFlush";
import { sendHealthScreeningWith } from "@/onboarding/outboxHealth";
import { clearPendingBirthDate, takePendingBirthDate } from "@/onboarding/pendingBirthDate";
import { deletePendingScreening, getPendingScreening } from "@/screening/screeningStore";

export type { FlushDeps, FlushResult } from "@/onboarding/outboxFlush";
export { backoffMs, errorCodeOf, flushOutboxWith, isRetryableError } from "@/onboarding/outboxFlush";
export type { OutboxOp } from "@/onboarding/onboardingRepository";

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export const sendOutboxEntry = async (entry: OutboxEntry): Promise<void> => {
  const payload = JSON.parse(entry.payloadJson) as Record<string, unknown>;
  if (entry.op === "consent") {
    await postConsent({
      client_id: String(payload.client_id),
      policy_version: String(payload.policy_version),
      policy_locale: payload.policy_locale === "en" ? "en" : "es",
      age_confirmed: Boolean(payload.age_confirmed),
    });
    return;
  }
  if (entry.op === "patch_screen") {
    const values = { ...((payload.values ?? {}) as Record<string, unknown>) };
    if (payload.uses_pending_birth_date) {
      const birth = await takePendingBirthDate();
      if (!birth) {
        throw new ApiError("pending_birth_date_missing", 422);
      }
      values.birth_date = birth;
    }
    await patchOnboarding({
      screen: Number(payload.screen),
      values,
      client_updated_at: String(payload.client_updated_at),
    });
    await clearPendingBirthDate();
    return;
  }
  if (entry.op === "complete") {
    await completeOnboarding({
      training_weekdays: Array.isArray(payload.training_weekdays)
        ? (payload.training_weekdays as number[])
        : undefined,
      client_completed_at: String(payload.client_completed_at),
    });
    const { getFlag } = await import("@/flags/flags");
    if (getFlag("slice_b_guided_plan")) {
      const { runFullSync } = await import("@/sync/engine");
      await runFullSync().catch(() => undefined);
    }
    return;
  }
  if (entry.op === "proposal_request") {
    await postProposalRequest({
      client_id: String(payload.client_id),
      plan_id: String(payload.plan_id),
      base_plan_version: Number(payload.base_plan_version),
      reason_key: String(payload.reason_key),
      reason_params: (payload.reason_params ?? {}) as Record<string, number>,
    });
    return;
  }
  if (entry.op === "proposal_decision") {
    await postProposalDecision(String(payload.proposal_id), {
      decision: payload.decision === "accept" ? "accept" : "dismiss",
      client_id: String(payload.client_id),
    });
    return;
  }
  if (entry.op !== "health_screening") {
    throw new ApiError("unknown_outbox_op", 422);
  }
  const clientId = String(payload.client_id);
  try {
    await sendHealthScreeningWith(clientId, {
      getPending: getPendingScreening,
      post: async (body) => {
        await postHealthScreening(body);
      },
      deletePending: deletePendingScreening,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "screening_payload_missing") {
      throw new ApiError("screening_payload_missing", 422);
    }
    throw error;
  }
};

export const flushOutbox = async (): Promise<FlushResult> =>
  flushOutboxWith({
    listEntries: listOutbox,
    incrementAttempt: incrementOutboxAttempt,
    deleteEntry: deleteOutboxEntry,
    send: sendOutboxEntry,
    sleep,
  });
