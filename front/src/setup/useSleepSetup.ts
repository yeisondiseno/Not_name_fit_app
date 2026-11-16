// Utils
import { patchSetupSleep } from "@/api/setupApi";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { trackEvent } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";

export const persistSleepSetupWrite = async (input: {
  values: {
    usual_bedtime: string;
    usual_wake_time: string;
    sleep_quality_baseline: number;
  };
  targetSleepHours: number;
}): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  const clientUpdatedAt = new Date().toISOString();
  const payload = { step: 0, values: input.values, client_updated_at: clientUpdatedAt };
  assertOutboxPayload("setup_step_sleep", payload);
  await updateUserProfile(user.id, {
    sleepSetupStep: SLEEP_STEP_DONE,
    sleepSetupCompletedAt: clientUpdatedAt,
    targetSleepHours: input.targetSleepHours,
  });
  useSessionStore.getState().setSession({
    sleepSetupStep: SLEEP_STEP_DONE,
    sleepSetupCompletedAt: clientUpdatedAt,
  });
  await enqueueOutbox("setup_step_sleep", payload);
  void flushOutbox().catch(() => undefined);
  trackEvent("setup_step_completed", { block: "sleep", step: 0 });
  trackEvent("setup_completed", { block: "sleep" });
  try {
    await patchSetupSleep(payload);
  } catch {
    /* outbox will retry */
  }
};