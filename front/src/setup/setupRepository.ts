// Utils
import type { SetupState } from "@/api/setupApi";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { saveSleepSchedulePrefs } from "@/repositories/sleepScheduleRepository";
import { useSessionStore } from "@/stores/appStores";

export const applySetupState = async (state: SetupState): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  const updated = await updateUserProfile(user.id, {
    trainingSetupStep: state.training.step,
    trainingSetupCompletedAt: state.training.completed_at,
    foodSetupStep: state.food.step,
    foodSetupCompletedAt: state.food.completed_at,
    sleepSetupStep: state.sleep.step,
    sleepSetupCompletedAt: state.sleep.completed_at,
    serverFetchedAt: state.server_time,
  });
  if (state.sleep.wake_time) {
    await saveSleepSchedulePrefs(user.id, { wakeTime: state.sleep.wake_time });
  }
  if (state.sleep.target_sleep_hours !== undefined) {
    await updateUserProfile(user.id, { targetSleepHours: state.sleep.target_sleep_hours });
  }
  useSessionStore.getState().setSession({
    trainingSetupStep: updated.trainingSetupStep,
    trainingSetupCompletedAt: updated.trainingSetupCompletedAt,
    foodSetupStep: updated.foodSetupStep,
    foodSetupCompletedAt: updated.foodSetupCompletedAt,
    sleepSetupStep: updated.sleepSetupStep,
    sleepSetupCompletedAt: updated.sleepSetupCompletedAt,
  });
};