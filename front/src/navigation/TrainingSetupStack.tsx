// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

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
const hiddenHeaderTitle = () => null;
const setupScreenTitle = { title: "" };
const setupScreenTitleNoGesture = { title: "", gestureEnabled: false as const };

export const TrainingSetupStack = () => {
  const theme = useTheme();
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

  const stackScreenOptions = useMemo(
    () => ({
      ...getCompactHeaderOptions(theme),
      headerTitle: hiddenHeaderTitle,
      contentStyle: { backgroundColor: theme.colors.background },
      detachInactiveScreens: true as const,
    }),
    [theme],
  );
  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="TrainingSetupHealth"
        component={HealthCheckScreen}
        initialParams={{ mode: "training_setup" }}
        options={setupScreenTitleNoGesture}
      />
      <Stack.Screen
        name="TrainingSetupGoal"
        component={TrainingSetupGoalScreen}
        options={setupScreenTitle}
      />
      <Stack.Screen
        name="TrainingSetupExperience"
        component={TrainingSetupExperienceScreen}
        options={setupScreenTitle}
      />
      <Stack.Screen name="TrainingSetupDays" component={TrainingSetupDaysScreen} options={setupScreenTitle} />
      <Stack.Screen name="TrainingSetupPain" component={TrainingSetupPainScreen} options={setupScreenTitle} />
      <Stack.Screen
        name="TrainingSetupActivity"
        component={TrainingSetupActivityScreen}
        options={setupScreenTitle}
      />
      <Stack.Screen name="TrainingSetupPlace" component={TrainingSetupPlaceScreen} options={setupScreenTitle} />
      <Stack.Screen
        name="TrainingSetupInventory"
        component={TrainingSetupInventoryScreen}
        options={setupScreenTitle}
      />
      <Stack.Screen
        name="TrainingSetupReveal"
        component={TrainingSetupRevealScreen}
        options={setupScreenTitleNoGesture}
      />
      <Stack.Screen
        name="TrainingSetupLimited"
        component={TrainingSetupLimitedSummaryScreen}
        options={setupScreenTitleNoGesture}
      />
    </Stack.Navigator>
  );
};