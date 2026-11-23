// React
import { useCallback } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Utils
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { enqueueOutbox, type OutboxOp } from "@/onboarding/onboardingRepository";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { flushOutbox } from "@/onboarding/outbox";
import { advanceTrainingStep, routeForTrainingStep, TRAINING_STEP_DONE } from "@/setup/trainingSteps";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { TrainingSetupStackParamList } from "@/navigation/types";

const mergeProfile = (raw: string | null, patch: Record<string, unknown>): string => {
  const current = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  return JSON.stringify({ ...current, ...patch });
};

export const persistTrainingSetupWrite = async (input: {
  op: OutboxOp;
  payload: unknown;
  step: number;
  profilePatch?: Record<string, unknown>;
  trainingPlace?: "gym" | "home" | null;
  trainingSetupCompletedAt?: string | null;
  accountState?: import("@/domain/types").AccountState;
}): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  assertOutboxPayload(input.op, input.payload);
  const nextStep =
    input.trainingSetupCompletedAt !== undefined
      ? TRAINING_STEP_DONE
      : advanceTrainingStep(input.step, input.trainingPlace ?? readPlace(user.profileJson));
  await updateUserProfile(user.id, {
    profileJson: input.profilePatch ? mergeProfile(user.profileJson, input.profilePatch) : user.profileJson,
    trainingSetupStep: nextStep,
    trainingSetupCompletedAt:
      input.trainingSetupCompletedAt !== undefined
        ? input.trainingSetupCompletedAt
        : user.trainingSetupCompletedAt,
    trainingDaysPerWeek:
      (input.profilePatch?.days_per_week as number | undefined) ?? user.trainingDaysPerWeek,
    accountState: input.accountState ?? user.accountState,
    goal:
      input.op === "setup_step"
        ? user.goal
        : ((input.profilePatch?.goal as import("@/domain/types").UserGoal | undefined) ??
          user.goal),
  });
  await enqueueOutbox(input.op, input.payload);
  if (input.op === "setup_complete_training" || input.trainingSetupCompletedAt !== undefined) {
    queueMicrotask(() => {
      void flushOutbox().catch(() => undefined);
    });
  }
  const session = useSessionStore.getState();
  const patch: {
    trainingSetupStep?: number;
    trainingSetupCompletedAt?: string | null;
    accountState?: import("@/domain/types").AccountState;
  } = {};
  if (input.trainingSetupCompletedAt !== undefined) {
    if (input.trainingSetupCompletedAt !== session.trainingSetupCompletedAt) {
      patch.trainingSetupCompletedAt = input.trainingSetupCompletedAt;
    }
    patch.trainingSetupStep = TRAINING_STEP_DONE;
  } else if (nextStep !== session.trainingSetupStep) {
    patch.trainingSetupStep = nextStep;
  }
  if (input.accountState !== undefined && input.accountState !== session.accountState) {
    patch.accountState = input.accountState;
  }
  if (Object.keys(patch).length > 0) {
    useSessionStore.getState().setSession(patch);
  }
};

const readPlace = (profileJson: string | null): "gym" | "home" | null => {
  if (!profileJson) {
    return null;
  }
  try {
    const parsed = JSON.parse(profileJson) as { training_place?: "gym" | "home" };
    return parsed.training_place ?? null;
  } catch {
    return null;
  }
};

export const useTrainingSetup = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<TrainingSetupStackParamList>>();
  const goNext = useCallback(
    (fromStep: number, trainingPlace?: "gym" | "home" | null) => {
      const next = advanceTrainingStep(fromStep, trainingPlace);
      navigation.navigate(routeForTrainingStep(next));
    },
    [navigation],
  );

  return { goNext, persist: persistTrainingSetupWrite };
};