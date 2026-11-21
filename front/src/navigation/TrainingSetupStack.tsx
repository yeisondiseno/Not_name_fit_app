// React
import { useEffect, useState } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Screens
import { HealthCheckScreen } from "@/app/onboarding/HealthCheckScreen";
import { TrainingSetupActivityScreen } from "@/app/training/setup/TrainingSetupActivityScreen";
import { TrainingSetupDaysScreen } from "@/app/training/setup/TrainingSetupDaysScreen";
import { TrainingSetupExperienceScreen } from "@/app/training/setup/TrainingSetupExperienceScreen";
import { TrainingSetupGoalScreen } from "@/app/training/setup/TrainingSetupGoalScreen";
import { TrainingSetupInventoryScreen } from "@/app/training/setup/TrainingSetupInventoryScreen";
import { TrainingSetupPainScreen } from "@/app/training/setup/TrainingSetupPainScreen";
import { TrainingSetupPlaceScreen } from "@/app/training/setup/TrainingSetupPlaceScreen";
import { TrainingSetupLimitedSummaryScreen } from "@/app/training/setup/TrainingSetupLimitedSummaryScreen";
import { TrainingSetupRevealScreen } from "@/app/training/setup/TrainingSetupRevealScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { routeForTrainingStep, TRAINING_STEP_REVEAL } from "@/setup/trainingSteps";
import { trackEvent } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { TrainingSetupStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TrainingSetupStackParamList>();

export const TrainingSetupStack = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const [initialRouteName] = useState(() =>
    routeForTrainingStep(useSessionStore.getState().trainingSetupStep ?? 0),
  );

  useEffect(() => {
    trackEvent("setup_started", { block: "training" });
  }, []);

  useEffect(() => {
    return () => {
      if (useSessionStore.getState().trainingSetupCompletedAt === null) {
        const atStep = useSessionStore.getState().trainingSetupStep ?? 0;
        const reportStep = atStep > TRAINING_STEP_REVEAL ? TRAINING_STEP_REVEAL : atStep;
        trackEvent("setup_exited", { block: "training", step: reportStep });
      }
    };
  }, []);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        ...getCompactHeaderOptions(theme),
        headerTitle: () => null,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="TrainingSetupHealth"
        component={HealthCheckScreen}
        initialParams={{ mode: "training_setup" }}
        options={{ title: t("healthCheckTitle"), gestureEnabled: false }}
      />
      <Stack.Screen
        name="TrainingSetupGoal"
        component={TrainingSetupGoalScreen}
        options={{ title: t("goalTitle") }}
      />
      <Stack.Screen
        name="TrainingSetupExperience"
        component={TrainingSetupExperienceScreen}
        options={{ title: t("experienceTitle") }}
      />
      <Stack.Screen
        name="TrainingSetupDays"
        component={TrainingSetupDaysScreen}
        options={{ title: t("weekTitle") }}
      />
      <Stack.Screen
        name="TrainingSetupPain"
        component={TrainingSetupPainScreen}
        options={{ title: t("painTitle", { defaultValue: "Pain or injury" }) }}
      />
      <Stack.Screen
        name="TrainingSetupActivity"
        component={TrainingSetupActivityScreen}
        options={{ title: t("weekActivitiesTitle") }}
      />
      <Stack.Screen
        name="TrainingSetupPlace"
        component={TrainingSetupPlaceScreen}
        options={{ title: t("equipmentTitle") }}
      />
      <Stack.Screen
        name="TrainingSetupInventory"
        component={TrainingSetupInventoryScreen}
        options={{ title: t("equipment.home_dumbbells") }}
      />
      <Stack.Screen
        name="TrainingSetupReveal"
        component={TrainingSetupRevealScreen}
        options={{ title: t("revealTitle"), gestureEnabled: false }}
      />
      <Stack.Screen
        name="TrainingSetupLimited"
        component={TrainingSetupLimitedSummaryScreen}
        options={{ title: t("revealLimitedTitle"), gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
};