// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Screens
import { TrainingSetupStack } from "@/navigation/TrainingSetupStack";
import { LogAnotherScreen } from "@/app/training/LogAnotherScreen";
import { TrainingSessionRoute } from "@/app/training/TrainingSessionRoute";
import { TrainingHistoryScreen } from "@/app/training/TrainingHistoryScreen";
import { TrainingHomeScreen } from "@/app/training/TrainingHomeScreen";
import { TrainingPlanScreen } from "@/app/training/TrainingPlanScreen";
import { TrainingWeekScreen } from "@/app/training/TrainingWeekScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { TrainingStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TrainingStackParamList>();

export const TrainingStack = () => {
  const { t } = useTranslation("training");
  const theme = useTheme();

  return (
    <Stack.Navigator screenOptions={{ ...getCompactHeaderOptions(theme), detachInactiveScreens: true }}>
      <Stack.Screen name="TrainingHome" component={TrainingHomeScreen} options={{ title: t("title") }} />
      <Stack.Screen name="TrainingSession" component={TrainingSessionRoute} options={{ title: t("todayTitle") }} />
      <Stack.Screen name="TrainingWeek" component={TrainingWeekScreen} options={{ title: t("weekTitle") }} />
      <Stack.Screen name="TrainingPlan" component={TrainingPlanScreen} options={{ title: t("planTitle") }} />
      <Stack.Screen
        name="TrainingHistory"
        component={TrainingHistoryScreen}
        options={{ title: t("historyTitle") }}
      />
      <Stack.Screen
        name="TrainingLogAnother"
        component={LogAnotherScreen}
        options={{ title: t("logAnother") }}
      />
      <Stack.Screen
        name="TrainingSetup"
        component={TrainingSetupStack}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};
