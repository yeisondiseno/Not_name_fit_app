// Utils
import type { SetupState } from "@/api/setupApi";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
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
  useSessionStore.getState().setSession({
    trainingSetupStep: updated.trainingSetupStep,
    trainingSetupCompletedAt: updated.trainingSetupCompletedAt,
    foodSetupStep: updated.foodSetupStep,
    foodSetupCompletedAt: updated.foodSetupCompletedAt,
    sleepSetupStep: updated.sleepSetupStep,
    sleepSetupCompletedAt: updated.sleepSetupCompletedAt,
  });
};