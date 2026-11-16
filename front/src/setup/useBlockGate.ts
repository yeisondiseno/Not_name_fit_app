// React
import { useCallback } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { CompositeNavigationProp } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Utils
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { resolvedTrainingSetupRoute, type SetupGateInput } from "@/setup/gates";
import { getCurrentScreening } from "@/screening/screeningStore";
import { useFlag } from "@/flags/useFlag";
import { FOOD_STEP_DONE } from "@/setup/foodSteps";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { MainTabParamList, TrainingStackParamList } from "@/navigation/types";

export type SetupBlock = "training" | "food" | "sleep";

type TabNav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<TrainingStackParamList>
>;

export const useBlockGate = () => {
  const navigation = useNavigation<TabNav>();
  const v3 = useFlag("v3_onboarding_minimal");
  const v3Training = useFlag("v3_training_setup");
  const v3Food = useFlag("v3_food_setup");
  const v3Sleep = useFlag("v3_sleep_setup");
  const session = useSessionStore();

  const redirectIfNeeded = useCallback(
    async (block: SetupBlock): Promise<boolean> => {
      if (!v3 || session.onboardingVariant !== "v3" || !session.onboardingComplete) {
        return false;
      }
      if (block === "food" && v3Food && (session.foodSetupStep ?? 0) < FOOD_STEP_DONE) {
        navigation.navigate("Nutrition");
        return true;
      }
      if (block === "sleep" && v3Sleep && (session.sleepSetupStep ?? 0) < SLEEP_STEP_DONE) {
        navigation.navigate("Sleep");
        return true;
      }
      if (block !== "training" || !v3Training) {
        return false;
      }
      if (session.trainingSetupCompletedAt !== null) {
        return false;
      }
      const [profile, screening] = await Promise.all([
        readCachedProfile(),
        getCurrentScreening(),
      ]);
      const input: SetupGateInput = {
        v3TrainingSetup: true,
        onboardingVariant: session.onboardingVariant,
        onboardingComplete: session.onboardingComplete,
        trainingSetupCompletedAt: session.trainingSetupCompletedAt,
        trainingSetupStep: session.trainingSetupStep ?? 0,
        healthCheckAnswered: screening !== null,
        goalSet: (session.trainingSetupStep ?? 0) >= 2 || Boolean(profile.goal),
        accountState: session.accountState,
      };
      const route = resolvedTrainingSetupRoute(input, profile.training_place ?? null);
      navigation.navigate("Exercise", {
        screen: "TrainingSetup",
        params: { screen: route },
      });
      return true;
    },
    [navigation, session, v3, v3Training],
  );

  const trainingBlocked =
    v3 &&
    v3Training &&
    session.onboardingVariant === "v3" &&
    session.onboardingComplete &&
    session.trainingSetupCompletedAt === null;

  return { redirectIfNeeded, trainingBlocked };
};