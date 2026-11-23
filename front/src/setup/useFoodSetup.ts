// React
import { useCallback } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Utils
import { patchSetupFood } from "@/api/setupApi";
import { readFoodPending } from "@/food/foodPending";
import { deriveFoodBranches, f4CodesForStorage } from "@/food/foodBranches";
import { persistFoodFlags } from "@/food/foodFlags";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { FOOD_STEP_DONE, routeForFoodStep } from "@/setup/foodSteps";
import { fetchFoodSetupStatus } from "@/api/foodSetupApi";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { getCurrentScreening } from "@/screening/screeningStore";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { FoodSetupStackParamList } from "@/navigation/types";

export const persistFoodSetupWrite = async (input: {
  step: number;
  values: Record<string, unknown>;
  nextStep?: number;
  foodSetupCompletedAt?: string | null;
  localFlags?: import("@/food/foodFlags").FoodFlags;
}): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  const clientUpdatedAt = new Date().toISOString();
  const payload = { step: input.step, values: input.values, client_updated_at: clientUpdatedAt };
  assertOutboxPayload("setup_step_food", payload);
  const nextStep =
    input.nextStep ?? (input.step === FOOD_STEP_DONE ? FOOD_STEP_DONE : input.step + 1);
  await updateUserProfile(user.id, {
    foodSetupStep: nextStep >= FOOD_STEP_DONE ? FOOD_STEP_DONE : nextStep,
    foodSetupCompletedAt:
      input.foodSetupCompletedAt !== undefined
        ? input.foodSetupCompletedAt
        : user.foodSetupCompletedAt,
  });
  useSessionStore.getState().setSession({
    foodSetupStep: nextStep >= FOOD_STEP_DONE ? FOOD_STEP_DONE : nextStep,
    foodSetupCompletedAt:
      input.foodSetupCompletedAt !== undefined
        ? input.foodSetupCompletedAt
        : user.foodSetupCompletedAt,
  });
  if (input.localFlags) {
    await persistFoodFlags(input.localFlags);
    void fetchFoodSetupStatus()
      .then(async (status) => {
        await persistFoodFlags({
          ...input.localFlags!,
          edSignals: status.flags.ed_signals,
          lowEaSignals: status.flags.low_ea_signals,
          obstetricOrLactation: status.flags.obstetric_or_lactation,
          clinicalExclusion: status.flags.clinical_exclusion,
        });
      })
      .catch(() => undefined);
  }
  await enqueueOutbox("setup_step_food", payload);
  void flushOutbox().catch(() => undefined);
};

export const completeFoodF4LocalFlags = async (
  answers: Record<string, string>,
): Promise<import("@/food/foodFlags").FoodFlags> => {
  const screening = await getCurrentScreening();
  const limited =
    screening?.effective_status === "limited" || screening?.status === "limited";
  const pending = await readFoodPending();
  const f3 = (pending.f3 as Record<string, unknown> | undefined) ?? {};
  const derived = deriveFoodBranches({
    f4_stored: f4CodesForStorage(answers),
    f3,
    screening_limited: limited,
    screening_obstetric: screening?.requires_obstetric_clearance === true,
    breastfeeding: Boolean(f3.breastfeeding),
  });
  return {
    foodSetupCompleted: true,
    edSignals: derived.training_flags.ed_signals,
    lowEaSignals: derived.training_flags.low_ea_signals,
    obstetricOrLactation: derived.training_flags.obstetric_or_lactation,
    clinicalExclusion: derived.training_flags.clinical_exclusion,
  };
};

export const useFoodSetup = () => {
  const navigation = useNavigation<NativeStackNavigationProp<FoodSetupStackParamList>>();
  const step = useSessionStore((s) => s.foodSetupStep ?? 0);

  const goToStep = useCallback(
    (targetStep: number, goalSet: boolean) => {
      const route = routeForFoodStep(targetStep, goalSet);
      navigation.navigate(route);
    },
    [navigation],
  );

  const goNext = useCallback(
    (goalSet: boolean) => {
      goToStep((useSessionStore.getState().foodSetupStep ?? step) + 1, goalSet);
    },
    [goToStep, step],
  );

  return { step, goNext, goToStep, persist: persistFoodSetupWrite, serverPatch: patchSetupFood };
};