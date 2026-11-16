// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Utils
import { patchSetupFood } from "@/api/setupApi";
import { deriveFoodBranches, f4CodesForStorage } from "@/food/foodBranches";
import { persistFoodFlags } from "@/food/foodFlags";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { FOOD_STEP_DONE, FOOD_STEP_F5, routeForFoodStep } from "@/setup/foodSteps";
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
  const nextStep = input.nextStep ?? input.step + 1;
  await updateUserProfile(user.id, {
    foodSetupStep: input.foodSetupCompletedAt ? FOOD_STEP_DONE : nextStep,
    foodSetupCompletedAt:
      input.foodSetupCompletedAt !== undefined
        ? input.foodSetupCompletedAt
        : user.foodSetupCompletedAt,
  });
  useSessionStore.getState().setSession({
    foodSetupStep: input.foodSetupCompletedAt ? FOOD_STEP_DONE : nextStep,
    foodSetupCompletedAt:
      input.foodSetupCompletedAt !== undefined
        ? input.foodSetupCompletedAt
        : user.foodSetupCompletedAt,
  });
  if (input.localFlags) {
    await persistFoodFlags(input.localFlags);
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
  const derived = deriveFoodBranches({
    f4_stored: f4CodesForStorage(answers),
    f3: {},
    screening_limited: limited,
    screening_obstetric: screening?.requires_obstetric_clearance === true,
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

  const goNext = (goalSet: boolean) => {
    const route = routeForFoodStep(step + 1, goalSet);
    navigation.navigate(route);
  };

  return { step, goNext, persist: persistFoodSetupWrite, serverPatch: patchSetupFood };
};