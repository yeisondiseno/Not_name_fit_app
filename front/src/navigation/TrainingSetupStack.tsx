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
import { TrainingSetupRevealScreen } from "@/app/training/setup/TrainingSetupRevealScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { routeForTrainingStep } from "@/setup/trainingSteps";
import { useSessionStore } from "@/stores/appStores";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { TrainingSetupStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TrainingSetupStackParamList>();

export const TrainingSetupStack = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const step = useSessionStore((state) => state.trainingSetupStep ?? 0);
  const initialRouteName = routeForTrainingStep(step);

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
    </Stack.Navigator>
  );
};