// Utils
import { patchSetupSleep } from "@/api/setupApi";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { saveSleepSchedulePrefs } from "@/repositories/sleepScheduleRepository";
import { clampTarget } from "@/domain/sleepSchedule";
import { trackEvent } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";

/** Saves (or edits) the schedule: a fixed wake time + a 7–9 h target. Offline-first via the outbox. */
export const persistSleepSchedule = async (input: {
  wakeTime: string;
  targetSleepHours: number;
}): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  const target = clampTarget(input.targetSleepHours);
  const firstTime = user.sleepSetupCompletedAt === null;
  const clientUpdatedAt = new Date().toISOString();
  const payload = {
    step: 0,
    values: { usual_wake_time: input.wakeTime, target_sleep_hours: target },
    client_updated_at: clientUpdatedAt,
  };
  assertOutboxPayload("setup_step_sleep", payload);
  const completedAt = user.sleepSetupCompletedAt ?? clientUpdatedAt;
  await updateUserProfile(user.id, {
    sleepSetupStep: SLEEP_STEP_DONE,
    sleepSetupCompletedAt: completedAt,
    targetSleepHours: target,
  });
  await saveSleepSchedulePrefs(user.id, { wakeTime: input.wakeTime });
  useSessionStore.getState().setSession({
    sleepSetupStep: SLEEP_STEP_DONE,
    sleepSetupCompletedAt: completedAt,
  });
  await enqueueOutbox("setup_step_sleep", payload);
  void flushOutbox().catch(() => undefined);
  if (firstTime) {
    trackEvent("setup_step_completed", { block: "sleep", step: 0 });
    trackEvent("setup_completed", { block: "sleep" });
  }
  try {
    await patchSetupSleep(payload);
  } catch {
    /* outbox will retry */
  }
};
