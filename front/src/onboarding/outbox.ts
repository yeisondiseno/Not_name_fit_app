// Utils
import { ApiError } from "@/api/client";
import { completeOnboarding, patchOnboarding, postConsent } from "@/api/onboardingApi";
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
    await patchOnboarding({
      screen: Number(payload.screen),
      values: (payload.values ?? {}) as Record<string, unknown>,
      client_updated_at: String(payload.client_updated_at),
    });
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
